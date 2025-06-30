import { EventEmitter } from 'events';
import {
  CellId,
  CellIdentity,
  CellState,
  CellContext,
  CellConfig,
  CellLifecycle,
  CellMessage,
  SensorReading,
  ActionResult,
  Decision,
  Experience,
  Goal,
  Pattern,
  Learning,
  Evolution
} from './cell-types';

/**
 * Core Cell Interface
 * Defines the contract that all autonomous cells must implement
 */
export interface ICell extends EventEmitter {
  // Identity & State
  readonly id: CellId;
  readonly identity: CellIdentity;
  readonly state: CellState;
  readonly lifecycle: CellLifecycle;

  // Core Capabilities
  sense(): Promise<SensorReading[]>;
  decide(context: CellContext): Promise<Decision>;
  act(decision: Decision): Promise<ActionResult>;
  learn(experience: Experience): Promise<Learning>;
  
  // Lifecycle Management
  initialize(config: CellConfig): Promise<void>;
  start(): Promise<void>;
  stop(): Promise<void>;
  hibernate(): Promise<void>;
  awaken(): Promise<void>;
  terminate(): Promise<void>;

  // Context & Health
  getContext(): CellContext;
  getHealth(): Promise<HealthReport>;
  diagnose(): Promise<Diagnosis>;
  repair(issue: Issue): Promise<boolean>;

  // Communication
  send(message: CellMessage): Promise<void>;
  receive(message: CellMessage): Promise<void>;
  broadcast(message: CellMessage, radius?: number): Promise<void>;
  
  // Collaboration
  discover(): Promise<ICell[]>;
  connect(cell: ICell): Promise<Connection>;
  collaborate(cells: ICell[], goal: Goal): Promise<CollaborationResult>;
  share(knowledge: Knowledge): Promise<void>;

  // Learning & Evolution
  extractPatterns(): Promise<Pattern[]>;
  evolve(pressure: SelectionPressure): Promise<Evolution>;
  mutate(rate: number): Promise<Mutation[]>;
  reproduce(): Promise<ICell>;

  // Persistence
  save(): Promise<CellSnapshot>;
  load(snapshot: CellSnapshot): Promise<void>;
  export(): Promise<CellExport>;
}

/**
 * Cell Factory Interface
 * For creating and managing cells
 */
export interface ICellFactory {
  create(config: CellConfig): Promise<ICell>;
  recreate(snapshot: CellSnapshot): Promise<ICell>;
  spawn(parent: ICell, mutation?: Mutation): Promise<ICell>;
  merge(cells: ICell[]): Promise<ICell>;
}

/**
 * Cell Component Interfaces
 */
export interface ISensor<T = any> {
  id: string;
  type: string;
  sensitivity: number;
  
  sense(): Promise<SensorReading<T>>;
  calibrate(params: CalibrationParams): Promise<void>;
  subscribe(handler: (reading: SensorReading<T>) => void): Unsubscribe;
  getCapabilities(): SensorCapabilities;
}

export interface IActuator<TAction = any, TResult = any> {
  id: string;
  type: string;
  power: number;
  
  act(action: TAction): Promise<ActionResult<TResult>>;
  validate(action: TAction): ValidationResult;
  getConstraints(): ActionConstraints;
  getCapabilities(): ActuatorCapabilities;
}

export interface IDecisionEngine {
  decide(context: CellContext, options?: DecisionOptions): Promise<Decision>;
  evaluate(decision: Decision, outcome: Outcome): number;
  addRule(rule: DecisionRule): void;
  removeRule(ruleId: string): void;
  getRules(): DecisionRule[];
}

export interface IMemory {
  store(key: string, value: any): Promise<void>;
  retrieve(key: string): Promise<any>;
  forget(key: string): Promise<void>;
  search(query: MemoryQuery): Promise<MemoryResult[]>;
  consolidate(): Promise<void>;
  getUsage(): MemoryUsage;
}

export interface ILearningEngine {
  learn(experience: Experience): Promise<Learning>;
  extractPattern(experiences: Experience[]): Promise<Pattern>;
  updateStrategy(strategy: Strategy, outcome: Outcome): Promise<Strategy>;
  getStrategies(): Strategy[];
  getPatterns(): Pattern[];
}

/**
 * Supporting Types
 */
export interface HealthReport {
  overall: number;
  components: ComponentHealth[];
  resources: ResourceUsage;
  alerts: HealthAlert[];
}

export interface ComponentHealth {
  component: string;
  status: 'healthy' | 'degraded' | 'failing';
  score: number;
  issues: Issue[];
}

export interface Issue {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  component: string;
  description: string;
  autoRepairable: boolean;
}

export interface Diagnosis {
  timestamp: number;
  issues: Issue[];
  recommendations: Recommendation[];
  prognosis: Prognosis;
}

export interface Recommendation {
  action: string;
  priority: number;
  expectedOutcome: string;
}

export interface Prognosis {
  lifeExpectancy: number;
  evolutionPotential: number;
  collaborationCapacity: number;
}

export interface Connection {
  id: string;
  localCell: CellId;
  remoteCell: CellId;
  established: number;
  quality: number;
  protocol: string;
}

export interface CollaborationResult {
  success: boolean;
  outcome: any;
  contributions: Map<CellId, Contribution>;
  learnings: Learning[];
}

export interface Contribution {
  cellId: CellId;
  actions: Action[];
  value: number;
  cost: ResourceCost;
}

export interface Knowledge {
  type: 'pattern' | 'strategy' | 'experience' | 'model';
  content: any;
  confidence: number;
  source: CellId;
  timestamp: number;
}

export interface SelectionPressure {
  type: 'performance' | 'efficiency' | 'adaptation' | 'cooperation';
  strength: number;
  target: string;
}

export interface Mutation {
  gene: string;
  type: 'addition' | 'deletion' | 'modification';
  value: any;
  impact?: number;
}

export interface CellSnapshot {
  identity: CellIdentity;
  state: CellState;
  memory: any;
  patterns: Pattern[];
  strategies: Strategy[];
  connections: Connection[];
  lifecycle: CellLifecycle;
  timestamp: number;
}

export interface CellExport {
  version: string;
  cell: CellSnapshot;
  lineage: CellSnapshot[];
  knowledge: Knowledge[];
  performance: PerformanceMetrics;
}

export interface CalibrationParams {
  baseline?: any;
  threshold?: number;
  filter?: any;
}

export interface SensorCapabilities {
  range: any;
  resolution: number;
  frequency: number;
  accuracy: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ActionConstraints {
  power: { min: number; max: number };
  frequency: number;
  cooldown: number;
  permissions: string[];
}

export interface ActuatorCapabilities {
  actions: string[];
  power: number;
  precision: number;
  speed: number;
}

export interface DecisionOptions {
  timeout?: number;
  depth?: number;
  parallel?: boolean;
  useClaudeEnhancement?: boolean;
}

export interface DecisionRule {
  id: string;
  condition: (context: CellContext) => boolean;
  action: (context: CellContext) => Decision;
  priority: number;
}

export interface MemoryQuery {
  type?: string;
  timeRange?: { start: number; end: number };
  tags?: string[];
  pattern?: string;
}

export interface MemoryResult {
  key: string;
  value: any;
  timestamp: number;
  relevance: number;
}

export interface MemoryUsage {
  used: number;
  capacity: number;
  entries: number;
  oldestEntry: number;
}

export interface ResourceUsage {
  cpu: number;
  memory: number;
  storage: number;
  network: number;
}

export interface HealthAlert {
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  timestamp: number;
}

export interface PerformanceMetrics {
  decisions: number;
  successRate: number;
  learningRate: number;
  collaborations: number;
  evolutions: number;
  uptime: number;
}

export interface Strategy {
  id: string;
  name: string;
  conditions: Condition[];
  actions: Action[];
  successRate: number;
  usage: number;
  evolved: boolean;
}

export interface Condition {
  type: string;
  evaluate: (context: CellContext) => boolean;
}

export interface Action {
  id: string;
  type: string;
  execute: (context: CellContext) => Promise<ActionResult>;
}

export interface Outcome {
  success: boolean;
  metrics: Record<string, number>;
  sideEffects?: any[];
}

export type Unsubscribe = () => void;