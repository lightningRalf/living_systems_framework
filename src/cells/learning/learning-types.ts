import {
  Experience,
  Pattern,
  Strategy,
  Learning,
  Evolution,
  Mutation,
  Decision,
  Outcome,
  CellContext
} from '../core/cell-types';

/**
 * Learning System Types
 * Enables cells to learn from experiences and evolve over time
 */

// Learning engine types
export enum LearningEngineType {
  REINFORCEMENT = 'reinforcement',
  SUPERVISED = 'supervised',
  UNSUPERVISED = 'unsupervised',
  EVOLUTIONARY = 'evolutionary',
  HYBRID = 'hybrid'
}

// Learning configuration
export interface LearningConfig {
  engine: LearningEngineType;
  
  // Core settings
  core: CoreLearningConfig;
  
  // Memory management
  memory: MemoryConfig;
  
  // Pattern recognition
  patterns: PatternConfig;
  
  // Strategy evolution
  strategies: StrategyConfig;
  
  // Knowledge sharing
  sharing: SharingConfig;
  
  // Evolution settings
  evolution?: EvolutionConfig;
}

export interface CoreLearningConfig {
  learningRate: number;         // 0-1: How quickly to adapt
  explorationRate: number;      // 0-1: Explore vs exploit
  discountFactor: number;       // 0-1: Future reward importance
  batchSize: number;            // Experiences per learning cycle
  updateFrequency: number;      // Ms between learning cycles
}

export interface MemoryConfig {
  capacity: number;             // Max experiences to store
  prioritization: 'fifo' | 'lifo' | 'importance' | 'diversity';
  consolidationInterval: number; // Ms between consolidations
  forgettingRate: number;       // 0-1: How quickly to forget
}

export interface PatternConfig {
  minInstances: number;         // Min occurrences to form pattern
  similarity: number;           // 0-1: Similarity threshold
  maxPatterns: number;          // Max patterns to maintain
  mergeSimilar: boolean;        // Merge similar patterns
  decayRate: number;           // Pattern importance decay
}

export interface StrategyConfig {
  minSuccessRate: number;       // Min success to keep strategy
  maxStrategies: number;        // Max concurrent strategies
  mutationRate: number;         // 0-1: Strategy mutation rate
  crossoverRate: number;        // 0-1: Strategy combination rate
  evaluationPeriod: number;     // Uses before evaluation
}

export interface SharingConfig {
  enabled: boolean;
  sharePatterns: boolean;
  shareStrategies: boolean;
  shareThreshold: number;       // Min confidence to share
  acceptThreshold: number;      // Min confidence to accept
}

export interface EvolutionConfig {
  enabled: boolean;
  generationSize: number;       // Experiences per generation
  mutationRate: number;         // 0-1: Mutation probability
  selectionPressure: number;    // 0-1: Fitness importance
  elitism: number;             // Top % to preserve
}

// Experience processing
export interface ExperienceProcessor {
  process(experience: Experience): ProcessedExperience;
  batch(experiences: Experience[]): ProcessedExperience[];
  evaluate(experience: Experience): ExperienceValue;
}

export interface ProcessedExperience extends Experience {
  features: FeatureVector;
  reward: number;
  importance: number;
  novelty: number;
  surprise: number;
}

export interface FeatureVector {
  contextual: number[];        // Context features
  sensory: number[];          // Sensor features
  action: number[];           // Action features
  temporal: number[];         // Time-based features
}

export interface ExperienceValue {
  immediate: number;          // Immediate reward/penalty
  future: number;            // Estimated future value
  total: number;             // Combined value
  confidence: number;        // Confidence in estimate
}

// Pattern recognition
export interface PatternRecognizer {
  recognize(experiences: Experience[]): Pattern[];
  match(experience: Experience, patterns: Pattern[]): PatternMatch[];
  merge(patterns: Pattern[]): Pattern;
  evolve(pattern: Pattern, experiences: Experience[]): Pattern;
}

export interface PatternMatch {
  pattern: Pattern;
  similarity: number;
  confidence: number;
  transformations: Transformation[];
}

export interface Transformation {
  type: 'scale' | 'shift' | 'rotate' | 'generalize';
  parameters: any;
}

export interface PatternInstance {
  experienceId: string;
  timestamp: number;
  variations: Record<string, any>;
  outcome: Outcome;
}

export interface ExtendedPattern extends Pattern {
  id: string;
  type: PatternType;
  signature: FeatureVector;
  instances: PatternInstance[];
  frequency: number;
  reliability: number;
  lastSeen: number;
  evolution: PatternEvolution[];
}

export enum PatternType {
  SEQUENCE = 'sequence',          // Temporal sequences
  CORRELATION = 'correlation',    // Variable correlations
  CAUSALITY = 'causality',       // Cause-effect relationships
  CYCLE = 'cycle',               // Repeating cycles
  ANOMALY = 'anomaly',           // Unusual patterns
  EMERGENCE = 'emergence'         // Emergent behaviors
}

export interface PatternEvolution {
  timestamp: number;
  change: 'discovered' | 'reinforced' | 'weakened' | 'modified' | 'merged';
  details: any;
}

// Strategy management
export interface StrategyManager {
  create(pattern: Pattern, outcomes: Outcome[]): Strategy;
  evaluate(strategy: Strategy, outcome: Outcome): StrategyEvaluation;
  adapt(strategy: Strategy, feedback: StrategyFeedback): Strategy;
  combine(strategies: Strategy[]): Strategy;
  prune(strategies: Strategy[]): Strategy[];
}

export interface StrategyEvaluation {
  effectiveness: number;        // 0-1: How well it works
  efficiency: number;          // 0-1: Resource efficiency
  reliability: number;         // 0-1: Consistency
  adaptability: number;        // 0-1: Flexibility
  overall: number;            // Weighted score
}

export interface StrategyFeedback {
  outcome: Outcome;
  context: CellContext;
  unexpected: boolean;
  learnings: string[];
}

export interface ExtendedStrategy extends Strategy {
  components: StrategyComponent[];
  preconditions: Precondition[];
  postconditions: Postcondition[];
  parameters: StrategyParameters;
  history: StrategyHistory;
}

export interface StrategyComponent {
  type: 'rule' | 'pattern' | 'heuristic' | 'model';
  weight: number;
  source: string;
}

export interface Precondition {
  check: (context: CellContext) => boolean;
  description: string;
  required: boolean;
}

export interface Postcondition {
  check: (outcome: Outcome) => boolean;
  description: string;
  expected: boolean;
}

export interface StrategyParameters {
  tunable: TunableParameter[];
  fixed: Record<string, any>;
}

export interface TunableParameter {
  name: string;
  type: 'number' | 'boolean' | 'enum';
  range?: { min: number; max: number };
  values?: any[];
  current: any;
  optimal?: any;
}

export interface StrategyHistory {
  created: number;
  uses: number;
  successes: number;
  failures: number;
  modifications: Modification[];
  performance: PerformanceTrend;
}

export interface Modification {
  timestamp: number;
  type: 'parameter' | 'component' | 'condition';
  before: any;
  after: any;
  reason: string;
}

export interface PerformanceTrend {
  trend: 'improving' | 'stable' | 'declining';
  recentRate: number;
  overallRate: number;
  volatility: number;
}

// Knowledge synthesis
export interface KnowledgeSynthesizer {
  synthesize(learnings: Learning[]): Knowledge;
  integrate(knowledge: Knowledge, existing: Knowledge): Knowledge;
  abstract(patterns: Pattern[]): AbstractConcept;
  generalize(strategies: Strategy[]): GeneralPrinciple;
}

export interface Knowledge {
  concepts: AbstractConcept[];
  principles: GeneralPrinciple[];
  relationships: Relationship[];
  constraints: LearnedConstraint[];
  meta: MetaKnowledge;
}

export interface AbstractConcept {
  id: string;
  name: string;
  definition: string;
  examples: any[];
  properties: Property[];
  relationships: string[];
}

export interface Property {
  name: string;
  type: string;
  values: any[];
  importance: number;
}

export interface GeneralPrinciple {
  id: string;
  statement: string;
  conditions: string[];
  evidence: Evidence[];
  confidence: number;
  scope: 'local' | 'domain' | 'universal';
}

export interface Evidence {
  type: 'empirical' | 'derived' | 'theoretical';
  source: string;
  strength: number;
}

export interface Relationship {
  from: string;
  to: string;
  type: 'causes' | 'correlates' | 'prevents' | 'enables' | 'requires';
  strength: number;
  bidirectional: boolean;
}

export interface LearnedConstraint {
  type: string;
  expression: string;
  learned: number;
  violations: number;
  importance: number;
}

export interface MetaKnowledge {
  learningRate: number;
  knowledgeGrowth: number;
  conceptFormationRate: number;
  abstractionLevel: number;
  coherence: number;
}

// Evolution system
export interface EvolutionEngine {
  evolve(cell: CellContext, pressure: SelectionPressure): Evolution;
  mutate(genome: Genome, rate: number): Mutation[];
  crossover(parent1: Genome, parent2: Genome): Genome;
  select(population: Genome[], fitness: number[]): Genome[];
}

export interface Genome {
  genes: Gene[];
  fitness?: number;
  age: number;
  lineage: string[];
}

export interface Gene {
  id: string;
  type: 'parameter' | 'structure' | 'behavior' | 'goal';
  value: any;
  mutable: boolean;
  dominance: number;
}

export interface SelectionPressure {
  type: string;
  strength: number;
  target: string;
  optimize: 'minimize' | 'maximize';
}

export interface FitnessFunction {
  evaluate(genome: Genome, context: CellContext): number;
  components: FitnessComponent[];
}

export interface FitnessComponent {
  name: string;
  weight: number;
  calculate: (genome: Genome, context: CellContext) => number;
}

// Learning interfaces
export interface ILearningEngine {
  configure(config: LearningConfig): void;
  learn(experience: Experience): Promise<Learning>;
  extractPatterns(experiences: Experience[]): Promise<Pattern[]>;
  developStrategy(pattern: Pattern, experiences: Experience[]): Promise<Strategy>;
  evolve(pressure: SelectionPressure): Promise<Evolution>;
  synthesize(): Promise<Knowledge>;
  share(): Promise<SharableKnowledge>;
  getMetrics(): LearningMetrics;
}

export interface SharableKnowledge {
  patterns: Pattern[];
  strategies: Strategy[];
  concepts: AbstractConcept[];
  principles: GeneralPrinciple[];
  metadata: {
    source: string;
    confidence: number;
    timestamp: number;
    context: string;
  };
}

export interface LearningMetrics {
  totalExperiences: number;
  patternsRecognized: number;
  strategiesDeveloped: number;
  learningRate: number;
  knowledgeGrowth: number;
  adaptationSpeed: number;
  generalizationAbility: number;
  innovationRate: number;
}

// Memory interfaces
export interface IExperienceMemory {
  store(experience: Experience): void;
  retrieve(query: MemoryQuery): Experience[];
  consolidate(): void;
  forget(criteria: ForgetCriteria): number;
  getStats(): MemoryStats;
}

export interface MemoryQuery {
  timeRange?: { start: number; end: number };
  similarity?: { to: Experience; threshold: number };
  outcome?: 'success' | 'failure';
  pattern?: string;
  limit?: number;
}

export interface ForgetCriteria {
  age?: number;
  importance?: number;
  redundancy?: number;
  random?: number;
}

export interface MemoryStats {
  total: number;
  recent: number;
  important: number;
  patterns: number;
  capacity: number;
  utilizatio​n: number;
}