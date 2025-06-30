import { EventEmitter } from 'events';
import {
  IActuator,
  ActuatorConfig,
  ActuatorType,
  ActuatorHealth,
  ActuatorDiagnostics,
  ValidationResult,
  ValidationLevel,
  ExecutionStatus,
  ActionExecution,
  ResourceCapacity,
  ResourceUsage,
  RiskAssessment,
  ActionValidator,
  ActionPreprocessor,
  ActionPostprocessor
} from './actuator-types';
import { ActionResult, Action, CellContext } from '../core/cell-types';

/**
 * Base Actuator Implementation
 * Provides common functionality for all actuator types
 */
export abstract class BaseActuator<TAction = any, TResult = any> 
  extends EventEmitter 
  implements IActuator<TAction, TResult> {
  
  public readonly id: string;
  public readonly type: ActuatorType;
  protected config: ActuatorConfig;
  
  private powerLevel: number;
  private isInitialized: boolean = false;
  
  // Execution tracking
  private executions: Map<string, ActionExecution> = new Map();
  private executionHistory: ActionExecution[] = [];
  
  // Health metrics
  private totalActions: number = 0;
  private successfulActions: number = 0;
  private failedActions: number = 0;
  private executionTimes: number[] = [];
  private errors: Map<string, number> = new Map();
  private lastActionTime: number = 0;
  
  // Rate limiting
  private actionTimestamps: number[] = [];
  private resourceUsage: Map<string, number> = new Map();
  private resourceResetTimers: Map<string, NodeJS.Timer> = new Map();
  
  // Processing pipeline
  private validators: ActionValidator[] = [];
  private preprocessors: ActionPreprocessor[] = [];
  private postprocessors: ActionPostprocessor[] = [];

  constructor(config: ActuatorConfig) {
    super();
    this.id = config.id;
    this.type = config.type;
    this.config = config;
    this.powerLevel = config.power.default;
    
    // Setup processing pipeline
    if (config.validators) {
      this.validators = [...config.validators];
    }
    if (config.preprocessors) {
      this.preprocessors = [...config.preprocessors];
    }
    if (config.postprocessors) {
      this.postprocessors = [...config.postprocessors];
    }
  }

  /**
   * Initialize actuator
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      await this.doInitialize();
      this.isInitialized = true;
      this.emit('initialized', { actuatorId: this.id });
    } catch (error) {
      this.emit('initializationError', { error });
      throw error;
    }
  }

  /**
   * Shutdown actuator
   */
  async shutdown(): Promise<void> {
    if (!this.isInitialized) return;
    
    try {
      // Clear resource timers
      for (const timer of this.resourceResetTimers.values()) {
        clearInterval(timer);
      }
      this.resourceResetTimers.clear();
      
      await this.doShutdown();
      this.isInitialized = false;
      this.emit('shutdown', { actuatorId: this.id });
    } catch (error) {
      this.emit('shutdownError', { error });
      throw error;
    }
  }

  /**
   * Execute action
   */
  async act(action: TAction): Promise<ActionResult<TResult>> {
    if (!this.isInitialized) {
      throw new Error('Actuator not initialized');
    }
    
    const execution: ActionExecution = {
      id: this.generateExecutionId(),
      action: action as any,
      actuatorId: this.id,
      startTime: Date.now(),
      status: ExecutionStatus.PENDING,
      context: {
        power: this.powerLevel,
        retries: 0,
        validationResult: { valid: false, errors: [], warnings: [], risk: { level: 'low', factors: [], mitigations: [] } },
        resources: { cpu: 0, memory: 0, io: 0, network: 0 }
      }
    };
    
    this.executions.set(execution.id, execution);
    this.emit('actionStart', { execution });
    
    try {
      // Validation phase
      execution.status = ExecutionStatus.VALIDATING;
      const validationResult = await this.performValidation(action);
      execution.context.validationResult = validationResult;
      
      if (!validationResult.valid) {
        throw new Error(`Validation failed: ${validationResult.errors.map(e => e.message).join(', ')}`);
      }
      
      // Check constraints
      if (!this.checkResourceConstraints(action as any)) {
        throw new Error('Resource constraints exceeded');
      }
      
      // Preprocessing
      let processedAction = action;
      for (const preprocessor of this.preprocessors) {
        const result = preprocessor.process(processedAction as any);
        if (!result) {
          throw new Error(`Preprocessing failed: ${preprocessor.name}`);
        }
        processedAction = result as TAction;
      }
      
      // Execute action
      execution.status = ExecutionStatus.EXECUTING;
      const startTime = Date.now();
      
      let result = await this.doAct(processedAction);
      
      // Apply power scaling
      result = this.applyPowerScaling(result);
      
      // Postprocessing
      for (const postprocessor of this.postprocessors) {
        result = postprocessor.process(result);
      }
      
      // Success handling
      execution.status = ExecutionStatus.COMPLETED;
      execution.endTime = Date.now();
      execution.result = result;
      
      this.updateHealthMetrics(true, Date.now() - startTime);
      this.updateResourceUsage(action as any);
      
      this.emit('actionComplete', { execution, result });
      return result;
      
    } catch (error: any) {
      // Failure handling
      execution.status = ExecutionStatus.FAILED;
      execution.endTime = Date.now();
      
      const errorResult: ActionResult = {
        actuatorId: this.id,
        timestamp: Date.now(),
        success: false,
        error
      };
      
      execution.result = errorResult;
      
      this.updateHealthMetrics(false, 0);
      this.recordError(error);
      
      // Attempt rollback if configured
      if (this.config.safety.rollback && execution.context.rollbackAction) {
        try {
          await this.rollback(execution);
          execution.status = ExecutionStatus.ROLLED_BACK;
        } catch (rollbackError) {
          this.emit('rollbackError', { execution, error: rollbackError });
        }
      }
      
      this.emit('actionFailed', { execution, error });
      return errorResult;
      
    } finally {
      this.executionHistory.push(execution);
      this.executions.delete(execution.id);
      
      // Maintain history size
      if (this.executionHistory.length > 1000) {
        this.executionHistory = this.executionHistory.slice(-500);
      }
    }
  }

  /**
   * Validate action
   */
  validate(action: TAction): ValidationResult {
    const errors: any[] = [];
    const warnings: any[] = [];
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
    const riskFactors: any[] = [];
    
    // Basic validation
    if (!this.isValidAction(action)) {
      errors.push({
        code: 'INVALID_ACTION',
        message: 'Action structure is invalid'
      });
    }
    
    // Apply custom validators
    for (const validator of this.validators) {
      const result = validator.validate(action as any, {} as CellContext);
      errors.push(...result.errors);
      warnings.push(...result.warnings);
      
      if (result.risk.level > riskLevel) {
        riskLevel = result.risk.level;
      }
      riskFactors.push(...result.risk.factors);
    }
    
    // Power validation
    if (this.powerLevel < this.config.power.min) {
      errors.push({
        code: 'INSUFFICIENT_POWER',
        message: `Power level ${this.powerLevel} below minimum ${this.config.power.min}`
      });
    }
    
    return {
      valid: errors.length === 0,
      errors,
      warnings,
      risk: {
        level: riskLevel,
        factors: riskFactors,
        mitigations: this.getRiskMitigations(riskFactors)
      }
    };
  }

  /**
   * Power management
   */
  setPower(level: number): void {
    const clampedLevel = Math.max(
      this.config.power.min,
      Math.min(this.config.power.max, level)
    );
    
    this.powerLevel = clampedLevel;
    this.emit('powerChanged', { level: clampedLevel });
  }

  getPower(): number {
    return this.powerLevel;
  }

  /**
   * Check constraints
   */
  checkConstraints(action: TAction, context: CellContext): boolean {
    // Check global constraints
    for (const constraint of this.config.safety.constraints) {
      if (!constraint.enforce(context)) {
        return false;
      }
    }
    
    // Check resource constraints
    return this.checkResourceConstraints(action as any);
  }

  /**
   * Get remaining capacity
   */
  getRemainingCapacity(): ResourceCapacity {
    const now = Date.now();
    
    // Calculate rate limit capacity
    if (this.config.resources?.rateLimit) {
      const { requests, window } = this.config.resources.rateLimit;
      const recentActions = this.actionTimestamps.filter(t => now - t < window);
      const remaining = Math.max(0, requests - recentActions.length);
      const resetIn = recentActions.length > 0 ? window - (now - recentActions[0]) : 0;
      
      const resourceMap = new Map<string, any>();
      
      // Add quota information
      if (this.config.resources.quotas) {
        for (const quota of this.config.resources.quotas) {
          const used = this.resourceUsage.get(quota.resource) || 0;
          resourceMap.set(quota.resource, {
            used,
            limit: quota.limit,
            available: Math.max(0, quota.limit - used)
          });
        }
      }
      
      return {
        actions: { remaining, resetIn },
        resources: resourceMap
      };
    }
    
    return {
      actions: { remaining: Infinity, resetIn: 0 },
      resources: new Map()
    };
  }

  /**
   * Health and diagnostics
   */
  getHealth(): ActuatorHealth {
    const successRate = this.totalActions > 0 
      ? this.successfulActions / this.totalActions 
      : 0;
    
    const avgLatency = this.executionTimes.length > 0
      ? this.executionTimes.reduce((sum, t) => sum + t, 0) / this.executionTimes.length
      : 0;
    
    const errors = Array.from(this.errors.entries()).map(([type, count]) => ({
      type,
      count,
      lastOccurred: Date.now(), // Would need to track this
      message: type
    }));
    
    let status: 'healthy' | 'degraded' | 'failed' = 'healthy';
    if (successRate < 0.5) status = 'failed';
    else if (successRate < 0.8) status = 'degraded';
    
    return {
      status,
      lastAction: this.lastActionTime,
      successRate,
      avgLatency,
      errors
    };
  }

  getDiagnostics(): ActuatorDiagnostics {
    const avgExecutionTime = this.executionTimes.length > 0
      ? this.executionTimes.reduce((sum, t) => sum + t, 0) / this.executionTimes.length
      : 0;
    
    return {
      totalActions: this.totalActions,
      successfulActions: this.successfulActions,
      failedActions: this.failedActions,
      avgExecutionTime,
      resourceUsage: this.getAverageResourceUsage(),
      errorDistribution: new Map(this.errors)
    };
  }

  /**
   * Rollback support
   */
  canRollback(action: TAction): boolean {
    return this.config.safety.rollback && this.doCanRollback(action);
  }

  async rollback(execution: ActionExecution): Promise<ActionResult> {
    if (!execution.context.rollbackAction) {
      throw new Error('No rollback action defined');
    }
    
    this.emit('rollbackStart', { execution });
    
    try {
      const result = await this.doRollback(execution);
      this.emit('rollbackComplete', { execution, result });
      return result;
    } catch (error) {
      this.emit('rollbackFailed', { execution, error });
      throw error;
    }
  }

  /**
   * Abstract methods to be implemented by subclasses
   */
  protected abstract doInitialize(): Promise<void>;
  protected abstract doShutdown(): Promise<void>;
  protected abstract doAct(action: TAction): Promise<ActionResult<TResult>>;
  protected abstract isValidAction(action: TAction): boolean;
  protected abstract doCanRollback(action: TAction): boolean;
  protected abstract doRollback(execution: ActionExecution): Promise<ActionResult>;

  /**
   * Protected helper methods
   */
  protected async performValidation(action: TAction): Promise<ValidationResult> {
    const baseResult = this.validate(action);
    
    // Add validation based on safety level
    switch (this.config.safety.validation) {
      case ValidationLevel.PARANOID:
        // Add extra paranoid checks
        break;
      case ValidationLevel.STRICT:
        // Add strict checks
        break;
      case ValidationLevel.BASIC:
        // Basic checks already done
        break;
    }
    
    return baseResult;
  }

  protected applyPowerScaling(result: ActionResult<TResult>): ActionResult<TResult> {
    // Default implementation - can be overridden
    return result;
  }

  protected checkResourceConstraints(action: Action): boolean {
    if (!this.config.resources) return true;
    
    const capacity = this.getRemainingCapacity();
    
    // Check rate limit
    if (capacity.actions.remaining <= 0) {
      return false;
    }
    
    // Check resource quotas
    // This would need to estimate resource usage for the action
    
    return true;
  }

  protected updateResourceUsage(action: Action): void {
    const now = Date.now();
    
    // Update rate limit tracking
    this.actionTimestamps.push(now);
    
    // Clean old timestamps
    if (this.config.resources?.rateLimit) {
      const window = this.config.resources.rateLimit.window;
      this.actionTimestamps = this.actionTimestamps.filter(t => now - t < window);
    }
    
    // Update quota usage (would need to implement based on action type)
  }

  private updateHealthMetrics(success: boolean, executionTime: number): void {
    this.totalActions++;
    this.lastActionTime = Date.now();
    
    if (success) {
      this.successfulActions++;
      this.executionTimes.push(executionTime);
      
      // Keep only last 100 execution times
      if (this.executionTimes.length > 100) {
        this.executionTimes = this.executionTimes.slice(-100);
      }
    } else {
      this.failedActions++;
    }
  }

  private recordError(error: Error): void {
    const errorType = error.constructor.name;
    this.errors.set(errorType, (this.errors.get(errorType) || 0) + 1);
  }

  private generateExecutionId(): string {
    return `${this.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getRiskMitigations(factors: any[]): string[] {
    // Default mitigations based on risk factors
    return [
      'Monitor execution closely',
      'Prepare rollback action',
      'Verify constraints before execution'
    ];
  }

  private getAverageResourceUsage(): ResourceUsage {
    // Would need to track this during execution
    return {
      cpu: 0,
      memory: 0,
      io: 0,
      network: 0
    };
  }
}