import { AgentMessage, Pattern, Learning } from '../../agents/founding/types';
import { KnowledgeNode } from '../../persistence/knowledge-store';

// Cell Identity & Classification
export type CellId = string;
export type CellType = 'sensor' | 'processor' | 'actuator' | 'coordinator' | 'specialist';

export interface CellIdentity {
  id: CellId;
  type: CellType;
  purpose: string;
  capabilities: CellCapability[];
  lineage?: CellId[]; // Parent cells for evolution tracking
  generation: number;
}

// Cell State Machine
export enum CellState {
  INITIALIZING = 'INITIALIZING',
  IDLE = 'IDLE',
  SENSING = 'SENSING',
  PROCESSING = 'PROCESSING',
  DECIDING = 'DECIDING',
  ACTING = 'ACTING',
  LEARNING = 'LEARNING',
  COLLABORATING = 'COLLABORATING',
  EVOLVING = 'EVOLVING',
  HIBERNATING = 'HIBERNATING',
  TERMINATING = 'TERMINATING'
}

export interface CellStateTransition {
  from: CellState;
  to: CellState;
  trigger: string;
  condition?: (context: CellContext) => boolean;
  action?: (context: CellContext) => Promise<void>;
}

// Core Cell Components
export interface SensorReading<T = any> {
  sensorId: string;
  timestamp: number;
  value: T;
  confidence: number;
  metadata?: Record<string, any>;
}

export interface ActionResult<T = any> {
  actuatorId: string;
  timestamp: number;
  success: boolean;
  result?: T;
  error?: Error;
  impact?: Impact;
}

export interface Decision {
  id: string;
  timestamp: number;
  goal: Goal;
  action: Action;
  confidence: number;
  reasoning: string[];
  alternatives?: Decision[];
}

export interface Experience {
  id: string;
  timestamp: number;
  context: CellContext;
  decision: Decision;
  outcome: Outcome;
  learning?: Learning;
}

// Cell Capabilities
export interface CellCapability {
  name: string;
  type: 'sense' | 'act' | 'process' | 'collaborate';
  parameters?: Record<string, any>;
  constraints?: Constraint[];
  cost?: ResourceCost;
}

export interface Constraint {
  type: 'resource' | 'time' | 'permission' | 'dependency';
  value: any;
  enforce: (context: CellContext) => boolean;
}

export interface ResourceCost {
  cpu?: number;
  memory?: number;
  energy?: number;
  time?: number;
}

// Goals & Actions
export interface Goal {
  id: string;
  type: 'survival' | 'growth' | 'collaboration' | 'exploration' | 'optimization';
  description: string;
  priority: number;
  criteria: SuccessCriteria[];
  deadline?: number;
  parent?: string; // Hierarchical goals
}

export interface Action {
  id: string;
  type: string;
  target: string;
  parameters: Record<string, any>;
  preconditions?: Condition[];
  expectedOutcome?: Outcome;
}

export interface Condition {
  type: string;
  evaluate: (context: CellContext) => boolean;
}

export interface SuccessCriteria {
  metric: string;
  operator: '>' | '<' | '=' | '>=' | '<=';
  value: number;
  weight?: number;
}

// Outcomes & Impact
export interface Outcome {
  success: boolean;
  metrics: Record<string, number>;
  sideEffects?: SideEffect[];
  learnings?: string[];
}

export interface SideEffect {
  type: 'positive' | 'negative' | 'neutral';
  description: string;
  scope: 'local' | 'cell' | 'colony' | 'system';
}

export interface Impact {
  immediate: Record<string, number>;
  projected: Record<string, number>;
  confidence: number;
}

// Cell Context
export interface CellContext {
  identity: CellIdentity;
  state: CellState;
  health: HealthMetrics;
  environment: EnvironmentSnapshot;
  memory: MemorySnapshot;
  goals: Goal[];
  capabilities: CellCapability[];
}

export interface HealthMetrics {
  overall: number; // 0-1
  components: {
    sensors: number;
    actuators: number;
    processor: number;
    memory: number;
  };
  resources: {
    cpu: number;
    memory: number;
    energy: number;
  };
  errors: ErrorMetric[];
}

export interface ErrorMetric {
  type: string;
  count: number;
  lastOccurred: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface EnvironmentSnapshot {
  timestamp: number;
  sensors: Record<string, SensorReading>;
  neighbors: CellReference[];
  resources: ResourceAvailability;
  threats: Threat[];
  opportunities: Opportunity[];
}

export interface CellReference {
  id: CellId;
  type: CellType;
  distance: number; // Network hops or physical distance
  lastSeen: number;
  reputation?: number;
}

export interface ResourceAvailability {
  cpu: number;
  memory: number;
  storage: number;
  bandwidth: number;
}

export interface Threat {
  type: string;
  severity: number;
  probability: number;
  mitigation?: Action;
}

export interface Opportunity {
  type: string;
  value: number;
  probability: number;
  action?: Action;
}

export interface MemorySnapshot {
  working: Record<string, any>;
  recent: Experience[];
  patterns: Pattern[];
  strategies: Strategy[];
}

// Learning & Evolution
export interface Strategy {
  id: string;
  name: string;
  conditions: Condition[];
  actions: Action[];
  successRate: number;
  usage: number;
  evolved: boolean;
}

export interface Evolution {
  generation: number;
  mutations: Mutation[];
  fitness: number;
  parentIds: CellId[];
  timestamp: number;
}

export interface Mutation {
  type: 'parameter' | 'strategy' | 'capability' | 'goal';
  target: string;
  change: any;
  impact?: number;
}

// Inter-Cell Communication
export interface CellMessage extends AgentMessage {
  cellId: CellId;
  protocol: 'discovery' | 'negotiation' | 'collaboration' | 'knowledge' | 'emergency';
  ttl?: number; // Time to live for message forwarding
}

export interface CellProtocol {
  name: string;
  version: string;
  messages: MessageTemplate[];
  handlers: Map<string, MessageHandler>;
}

export interface MessageTemplate {
  type: string;
  schema: Record<string, any>;
  validate: (message: CellMessage) => boolean;
}

export type MessageHandler = (message: CellMessage, context: CellContext) => Promise<CellMessage | void>;

// Cell Lifecycle
export interface CellLifecycle {
  birth: number;
  age: number;
  events: LifecycleEvent[];
  evolution: Evolution[];
}

export interface LifecycleEvent {
  timestamp: number;
  type: 'birth' | 'mutation' | 'hibernation' | 'awakening' | 'division' | 'merge' | 'death';
  details: Record<string, any>;
}

// Cell Configuration
export interface CellConfig {
  type: CellType;
  purpose: string;
  sensors: SensorConfig[];
  actuators: ActuatorConfig[];
  decisionConfig: DecisionConfig;
  learningConfig: LearningConfig;
  collaborationConfig: CollaborationConfig;
  constraints: Constraint[];
}

export interface SensorConfig {
  type: string;
  sensitivity: number;
  frequency: number;
  filters?: any[];
}

export interface ActuatorConfig {
  type: string;
  power: number;
  precision: number;
  safety: SafetyConfig;
}

export interface SafetyConfig {
  maxPower: number;
  cooldown: number;
  validation: (action: Action) => boolean;
}

export interface DecisionConfig {
  engine: 'rule-based' | 'goal-driven' | 'learning' | 'hybrid';
  timeout: number;
  parallelism: number;
  claudeIntegration?: boolean;
}

export interface LearningConfig {
  rate: number;
  memorySize: number;
  patternThreshold: number;
  shareKnowledge: boolean;
  evolutionRate: number;
}

export interface CollaborationConfig {
  maxPeers: number;
  trustThreshold: number;
  protocols: string[];
  roles: string[];
}