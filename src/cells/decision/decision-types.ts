import { 
  Decision, 
  Goal, 
  Action, 
  CellContext, 
  SensorReading,
  Experience,
  Pattern,
  Strategy,
  Outcome
} from '../core/cell-types';
import { ClaudeSDKAdapter } from '../../integrations/claude-sdk/claude-sdk-adapter';

/**
 * Decision Engine Types
 * Enables cells to make intelligent decisions based on goals and context
 */

// Decision engine types
export enum DecisionEngineType {
  RULE_BASED = 'rule-based',
  GOAL_DRIVEN = 'goal-driven',
  LEARNING_BASED = 'learning-based',
  HYBRID = 'hybrid',
  CLAUDE_ENHANCED = 'claude-enhanced'
}

// Decision configuration
export interface DecisionConfig {
  engine: DecisionEngineType;
  
  // Processing settings
  processing: ProcessingConfig;
  
  // Goal management
  goals: GoalConfig;
  
  // Rule system
  rules?: RuleConfig;
  
  // Learning integration
  learning?: LearningIntegrationConfig;
  
  // Claude enhancement
  claudeEnhancement?: ClaudeEnhancementConfig;
  
  // Decision constraints
  constraints: DecisionConstraint[];
}

export interface ProcessingConfig {
  timeout: number;              // Max decision time in ms
  parallelism: number;          // Number of parallel evaluations
  depth: number;                // Max reasoning depth
  cacheDecisions: boolean;      // Cache recent decisions
  batchSize: number;            // Batch similar decisions
}

export interface GoalConfig {
  maxActive: number;            // Max simultaneous goals
  priorityLevels: number;       // Number of priority levels
  replanInterval: number;       // Goal re-evaluation interval
  adaptivePriority: boolean;    // Adjust priorities based on success
}

export interface RuleConfig {
  maxRules: number;
  conflictResolution: 'priority' | 'specificity' | 'recency' | 'voting';
  learningEnabled: boolean;
  ruleEvolution: boolean;
}

export interface LearningIntegrationConfig {
  useHistoricalData: boolean;
  minExperiences: number;       // Min experiences before learning kicks in
  strategyThreshold: number;    // Success rate to promote to strategy
  patternRecognition: boolean;
}

export interface ClaudeEnhancementConfig {
  enabled: boolean;
  adapter: ClaudeSDKAdapter;
  triggers: ClaudeTrigger[];
  maxTokens: number;
  temperature: number;
}

export interface ClaudeTrigger {
  type: 'complexity' | 'uncertainty' | 'novel' | 'critical';
  threshold: number;
}

// Decision components
export interface DecisionRule {
  id: string;
  name: string;
  priority: number;
  
  // Rule condition
  condition: RuleCondition;
  
  // Rule action
  action: RuleAction;
  
  // Metadata
  created: number;
  lastUsed: number;
  successRate: number;
  usage: number;
}

export interface RuleCondition {
  type: 'simple' | 'composite' | 'pattern' | 'function';
  evaluate: (context: DecisionContext) => boolean;
  description?: string;
}

export interface RuleAction {
  type: string;
  generate: (context: DecisionContext) => Action;
  estimatedImpact?: Impact;
}

export interface DecisionConstraint {
  type: 'resource' | 'safety' | 'ethical' | 'performance';
  check: (decision: Decision, context: CellContext) => boolean;
  message?: string;
}

// Decision context
export interface DecisionContext {
  cell: CellContext;
  goals: Goal[];
  sensoryData: SensorReading[];
  recentDecisions: Decision[];
  experiences: Experience[];
  patterns: Pattern[];
  strategies: Strategy[];
  timestamp: number;
}

// Goal management
export interface GoalManager {
  goals: Map<string, ManagedGoal>;
  
  addGoal(goal: Goal): void;
  removeGoal(goalId: string): void;
  updateGoal(goalId: string, updates: Partial<Goal>): void;
  
  prioritize(): Goal[];
  decompose(goal: Goal): Goal[];
  checkConflicts(goals: Goal[]): Conflict[];
  
  evaluateProgress(goal: Goal, context: CellContext): Progress;
}

export interface ManagedGoal extends Goal {
  status: GoalStatus;
  progress: number;
  subgoals: string[];
  dependencies: string[];
  attempts: number;
  lastAttempt: number;
}

export enum GoalStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  PROGRESSING = 'progressing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  ABANDONED = 'abandoned'
}

export interface Conflict {
  goals: string[];
  type: 'resource' | 'mutual-exclusion' | 'dependency';
  severity: 'low' | 'medium' | 'high';
  resolution?: ConflictResolution;
}

export interface ConflictResolution {
  strategy: 'priority' | 'merge' | 'sequence' | 'abandon';
  plan: any;
}

export interface Progress {
  percentage: number;
  milestones: Milestone[];
  blockers: string[];
  estimatedCompletion?: number;
}

export interface Milestone {
  name: string;
  completed: boolean;
  timestamp?: number;
}

// Decision evaluation
export interface DecisionEvaluator {
  evaluate(options: DecisionOption[], context: DecisionContext): EvaluationResult[];
  rank(results: EvaluationResult[]): DecisionOption[];
  selectBest(ranked: DecisionOption[]): DecisionOption;
}

export interface DecisionOption {
  decision: Decision;
  source: 'rule' | 'goal' | 'strategy' | 'learning' | 'claude';
  confidence: number;
  reasoning: string[];
}

export interface EvaluationResult {
  option: DecisionOption;
  scores: EvaluationScores;
  risks: Risk[];
  benefits: Benefit[];
}

export interface EvaluationScores {
  goalAlignment: number;      // 0-1: How well it aligns with goals
  feasibility: number;        // 0-1: How likely to succeed
  efficiency: number;         // 0-1: Resource efficiency
  safety: number;            // 0-1: Safety score
  novelty: number;           // 0-1: How different from past decisions
  overall: number;           // 0-1: Weighted combination
}

export interface Risk {
  type: string;
  probability: number;
  impact: number;
  mitigation?: string;
}

export interface Benefit {
  type: string;
  probability: number;
  value: number;
  timeframe: 'immediate' | 'short-term' | 'long-term';
}

// Decision execution
export interface DecisionExecutor {
  execute(decision: Decision, context: CellContext): Promise<ExecutionResult>;
  monitor(executionId: string): ExecutionStatus;
  abort(executionId: string): Promise<boolean>;
}

export interface ExecutionResult {
  executionId: string;
  decision: Decision;
  startTime: number;
  endTime: number;
  outcome: Outcome;
  actualImpact: Impact;
  learnings: string[];
}

export interface ExecutionStatus {
  executionId: string;
  status: 'preparing' | 'executing' | 'monitoring' | 'completed' | 'failed' | 'aborted';
  progress: number;
  currentAction?: string;
  issues?: string[];
}

export interface Impact {
  resources: Record<string, number>;
  goals: Record<string, number>;    // Goal ID -> progress delta
  capabilities: Record<string, number>;
  environment: Record<string, any>;
}

// Learning integration
export interface LearningBridge {
  recordDecision(decision: Decision, outcome: Outcome): void;
  getSimilarExperiences(context: DecisionContext): Experience[];
  getRelevantStrategies(context: DecisionContext): Strategy[];
  extractDecisionPattern(decisions: Decision[]): Pattern | null;
  updateStrategySuccess(strategyId: string, success: boolean): void;
}

// Claude enhancement
export interface ClaudeEnhancer {
  shouldEnhance(context: DecisionContext): boolean;
  enhance(options: DecisionOption[], context: DecisionContext): Promise<EnhancedDecision>;
  explainDecision(decision: Decision): Promise<string>;
}

export interface EnhancedDecision {
  original: DecisionOption;
  enhanced: Decision;
  reasoning: string;
  confidence: number;
  alternativeConsiderations: string[];
}

// Decision history
export interface DecisionHistory {
  decisions: HistoricalDecision[];
  
  record(decision: Decision, context: DecisionContext, outcome: Outcome): void;
  query(criteria: QueryCriteria): HistoricalDecision[];
  analyze(): DecisionAnalysis;
}

export interface HistoricalDecision {
  id: string;
  timestamp: number;
  decision: Decision;
  context: DecisionContext;
  outcome: Outcome;
  impact: Impact;
  learnings: string[];
}

export interface QueryCriteria {
  timeRange?: { start: number; end: number };
  goalId?: string;
  actionType?: string;
  outcomeSuccess?: boolean;
  limit?: number;
}

export interface DecisionAnalysis {
  totalDecisions: number;
  successRate: number;
  avgConfidence: number;
  commonPatterns: Pattern[];
  improvementTrend: number;
  riskProfile: RiskProfile;
}

export interface RiskProfile {
  avgRiskTaken: number;
  riskSuccessCorrelation: number;
  highRiskSuccessRate: number;
  lowRiskSuccessRate: number;
}

// Decision interfaces
export interface IDecisionEngine {
  configure(config: DecisionConfig): void;
  decide(context: DecisionContext): Promise<Decision>;
  evaluate(decision: Decision, outcome: Outcome): void;
  getHealth(): DecisionEngineHealth;
  getDiagnostics(): DecisionEngineDiagnostics;
}

export interface DecisionEngineHealth {
  status: 'healthy' | 'degraded' | 'overloaded';
  avgDecisionTime: number;
  pendingDecisions: number;
  recentSuccessRate: number;
}

export interface DecisionEngineDiagnostics {
  totalDecisions: number;
  avgDecisionTime: number;
  ruleUtilization: Map<string, number>;
  goalCompletion: Map<string, number>;
  enhancementUsage: number;
  cacheHitRate: number;
}