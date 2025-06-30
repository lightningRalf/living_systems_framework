import { ActionResult, Action, CellContext, Constraint, ResourceCost } from '../core/cell-types';

/**
 * Actuator Framework Types
 * Enables cells to take actions in their environment
 */

// Base actuator types
export enum ActuatorType {
  // File system actuators
  FILE_WRITER = 'file-writer',
  FILE_MOVER = 'file-mover',
  FILE_DELETER = 'file-deleter',
  DIRECTORY_CREATOR = 'directory-creator',
  
  // Process actuators
  PROCESS_SPAWNER = 'process-spawner',
  PROCESS_KILLER = 'process-killer',
  COMMAND_EXECUTOR = 'command-executor',
  
  // Communication actuators
  MESSAGE_SENDER = 'message-sender',
  EVENT_EMITTER = 'event-emitter',
  API_CALLER = 'api-caller',
  
  // Data actuators
  DATA_TRANSFORMER = 'data-transformer',
  DATA_AGGREGATOR = 'data-aggregator',
  DATA_PERSISTER = 'data-persister',
  
  // Meta actuators
  CELL_SPAWNER = 'cell-spawner',
  CELL_MODIFIER = 'cell-modifier',
  STRATEGY_DEPLOYER = 'strategy-deployer'
}

// Actuator configuration
export interface ActuatorConfig {
  id: string;
  type: ActuatorType;
  name: string;
  description: string;
  
  // Power settings
  power: PowerConfig;
  
  // Safety settings
  safety: SafetyConfig;
  
  // Validation rules
  validators?: ActionValidator[];
  
  // Pre/post processors
  preprocessors?: ActionPreprocessor[];
  postprocessors?: ActionPostprocessor[];
  
  // Resource limits
  resources?: ResourceLimits;
}

export interface PowerConfig {
  min: number;          // Minimum power level (0-1)
  max: number;          // Maximum power level (0-1)
  default: number;      // Default power level
  precision: number;    // Power adjustment precision
}

export interface SafetyConfig {
  enabled: boolean;
  maxRetries: number;
  timeout: number;                    // Action timeout in ms
  cooldown: number;                   // Cooldown between actions
  validation: ValidationLevel;
  rollback: boolean;                  // Support rollback on failure
  constraints: Constraint[];
}

export enum ValidationLevel {
  NONE = 'none',
  BASIC = 'basic',
  STRICT = 'strict',
  PARANOID = 'paranoid'
}

export interface ResourceLimits {
  maxConcurrent: number;             // Max concurrent actions
  rateLimit: RateLimit;              // Rate limiting
  quotas: ResourceQuota[];           // Resource quotas
}

export interface RateLimit {
  requests: number;                  // Number of requests
  window: number;                    // Time window in ms
  strategy: 'sliding' | 'fixed' | 'token-bucket';
}

export interface ResourceQuota {
  resource: string;
  limit: number;
  period: number;                    // Reset period in ms
  enforce: 'soft' | 'hard';
}

// Action processing
export interface ActionValidator {
  name: string;
  validate: (action: Action, context: CellContext) => ValidationResult;
}

export interface ActionPreprocessor {
  name: string;
  process: (action: Action) => Action | null;
}

export interface ActionPostprocessor {
  name: string;
  process: (result: ActionResult) => ActionResult;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  risk: RiskAssessment;
}

export interface ValidationError {
  code: string;
  message: string;
  field?: string;
  suggestion?: string;
}

export interface ValidationWarning {
  code: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
}

export interface RiskAssessment {
  level: 'low' | 'medium' | 'high' | 'critical';
  factors: RiskFactor[];
  mitigations: string[];
}

export interface RiskFactor {
  type: string;
  impact: number;
  probability: number;
  description: string;
}

// Specific action types
export interface FileAction extends Action {
  type: 'write' | 'move' | 'delete' | 'create';
  parameters: {
    path: string;
    content?: string;
    destination?: string;
    permissions?: string;
    encoding?: string;
  };
}

export interface ProcessAction extends Action {
  type: 'spawn' | 'kill' | 'signal' | 'execute';
  parameters: {
    command?: string;
    args?: string[];
    pid?: number;
    signal?: string;
    options?: ProcessOptions;
  };
}

export interface ProcessOptions {
  cwd?: string;
  env?: Record<string, string>;
  timeout?: number;
  shell?: boolean;
}

export interface MessageAction extends Action {
  type: 'send' | 'broadcast' | 'reply';
  parameters: {
    to?: string;
    protocol: string;
    content: any;
    metadata?: Record<string, any>;
    ttl?: number;
  };
}

export interface DataAction extends Action {
  type: 'transform' | 'aggregate' | 'persist';
  parameters: {
    data: any;
    operation?: string;
    transformations?: Transformation[];
    destination?: string;
  };
}

export interface Transformation {
  type: string;
  params: any;
  condition?: (data: any) => boolean;
}

// Action execution
export interface ActionExecution {
  id: string;
  action: Action;
  actuatorId: string;
  startTime: number;
  endTime?: number;
  status: ExecutionStatus;
  result?: ActionResult;
  context: ExecutionContext;
}

export enum ExecutionStatus {
  PENDING = 'pending',
  VALIDATING = 'validating',
  EXECUTING = 'executing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  ROLLED_BACK = 'rolled_back'
}

export interface ExecutionContext {
  power: number;
  retries: number;
  validationResult: ValidationResult;
  resources: ResourceUsage;
  rollbackAction?: Action;
}

export interface ResourceUsage {
  cpu: number;
  memory: number;
  io: number;
  network: number;
}

// Action coordination
export interface ActionSequence {
  id: string;
  actions: SequenceStep[];
  strategy: 'sequential' | 'parallel' | 'pipeline';
  rollbackStrategy: 'all' | 'failed' | 'none';
}

export interface SequenceStep {
  action: Action;
  actuatorId: string;
  dependencies?: string[];
  condition?: (results: Map<string, ActionResult>) => boolean;
  onFailure?: 'stop' | 'continue' | 'retry' | 'alternative';
  alternative?: Action;
}

// Base actuator interface
export interface IActuator<TAction = any, TResult = any> {
  id: string;
  type: ActuatorType;
  config: ActuatorConfig;
  
  // Core operations
  act(action: TAction): Promise<ActionResult<TResult>>;
  validate(action: TAction): ValidationResult;
  
  // Power management
  setPower(level: number): void;
  getPower(): number;
  
  // Safety & constraints
  checkConstraints(action: TAction, context: CellContext): boolean;
  getRemainingCapacity(): ResourceCapacity;
  
  // Lifecycle
  initialize(): Promise<void>;
  shutdown(): Promise<void>;
  
  // Health & diagnostics
  getHealth(): ActuatorHealth;
  getDiagnostics(): ActuatorDiagnostics;
  
  // Rollback support
  canRollback(action: TAction): boolean;
  rollback(execution: ActionExecution): Promise<ActionResult>;
}

export interface ResourceCapacity {
  actions: {
    remaining: number;
    resetIn: number;
  };
  resources: Map<string, {
    used: number;
    limit: number;
    available: number;
  }>;
}

export interface ActuatorHealth {
  status: 'healthy' | 'degraded' | 'failed';
  lastAction: number;
  successRate: number;
  avgLatency: number;
  errors: ErrorInfo[];
}

export interface ErrorInfo {
  type: string;
  count: number;
  lastOccurred: number;
  message: string;
}

export interface ActuatorDiagnostics {
  totalActions: number;
  successfulActions: number;
  failedActions: number;
  avgExecutionTime: number;
  resourceUsage: ResourceUsage;
  errorDistribution: Map<string, number>;
}

// Actuator composition
export interface CompositeActuator extends IActuator {
  actuators: Map<string, IActuator>;
  
  addActuator(actuator: IActuator): void;
  removeActuator(actuatorId: string): void;
  
  // Coordinated actions
  executeSequence(sequence: ActionSequence): Promise<Map<string, ActionResult>>;
  executeParallel(actions: Action[]): Promise<ActionResult[]>;
}

// Actuator events
export interface ActuatorEvent {
  actuatorId: string;
  type: 'action-start' | 'action-complete' | 'action-failed' | 'validation-failed' | 'resource-limit';
  timestamp: number;
  data: any;
}

// Safety mechanisms
export interface SafetyMonitor {
  checkAction(action: Action, actuator: IActuator): SafetyCheck;
  recordExecution(execution: ActionExecution): void;
  getViolations(): SafetyViolation[];
}

export interface SafetyCheck {
  safe: boolean;
  violations: SafetyViolation[];
  recommendations: string[];
}

export interface SafetyViolation {
  type: 'power-limit' | 'rate-limit' | 'resource-limit' | 'constraint' | 'permission';
  severity: 'warning' | 'error' | 'critical';
  message: string;
  context: any;
}