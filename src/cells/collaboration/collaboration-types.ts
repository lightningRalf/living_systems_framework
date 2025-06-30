import {
  CellId,
  CellType,
  CellMessage,
  Goal,
  CellCapability,
  Pattern,
  Strategy,
  CellContext
} from '../core/cell-types';
import { ICell } from '../core/cell-interface';

/**
 * Cell Collaboration Types
 * Enables cells to discover, communicate, and work together
 */

// Collaboration patterns
export enum CollaborationPattern {
  PEER_TO_PEER = 'peer-to-peer',           // Direct cell communication
  HIERARCHICAL = 'hierarchical',            // Leader-follower structure
  SWARM = 'swarm',                         // Collective behavior
  MARKETPLACE = 'marketplace',              // Capability exchange
  CONSENSUS = 'consensus',                  // Group decision making
  FEDERATION = 'federation'                 // Autonomous groups
}

// Discovery protocol
export interface DiscoveryProtocol {
  method: DiscoveryMethod;
  config: DiscoveryConfig;
  filters: DiscoveryFilter[];
}

export enum DiscoveryMethod {
  BROADCAST = 'broadcast',                  // Announce presence
  REGISTRY = 'registry',                    // Central registry
  DHT = 'dht',                             // Distributed hash table
  GOSSIP = 'gossip',                       // Gossip protocol
  MULTICAST = 'multicast'                  // Multicast groups
}

export interface DiscoveryConfig {
  interval: number;                         // Discovery interval ms
  timeout: number;                          // Response timeout
  maxPeers: number;                         // Max peers to track
  ttl: number;                             // Time to live for announcements
}

export interface DiscoveryFilter {
  type: 'capability' | 'type' | 'goal' | 'distance' | 'reputation';
  criteria: any;
  required: boolean;
}

// Cell discovery
export interface CellAnnouncement {
  cellId: CellId;
  type: CellType;
  capabilities: CellCapability[];
  goals: string[];                          // Goal IDs
  location: NetworkLocation;
  metadata: AnnouncementMetadata;
}

export interface NetworkLocation {
  protocol: string;
  address: string;
  port?: number;
  region?: string;
}

export interface AnnouncementMetadata {
  timestamp: number;
  version: string;
  health: number;
  load: number;
  reputation?: number;
}

// Cell networking
export interface CellNetwork {
  topology: NetworkTopology;
  nodes: Map<CellId, NetworkNode>;
  edges: NetworkEdge[];
  protocols: Map<string, CellProtocol>;
}

export enum NetworkTopology {
  MESH = 'mesh',                           // Fully connected
  STAR = 'star',                           // Central hub
  RING = 'ring',                           // Circular connection
  TREE = 'tree',                           // Hierarchical tree
  HYBRID = 'hybrid'                        // Mixed topology
}

export interface NetworkNode {
  cellId: CellId;
  cell: ICell;
  connections: Set<CellId>;
  role: NodeRole;
  metrics: NodeMetrics;
}

export enum NodeRole {
  PEER = 'peer',
  LEADER = 'leader',
  FOLLOWER = 'follower',
  GATEWAY = 'gateway',
  OBSERVER = 'observer'
}

export interface NodeMetrics {
  latency: Map<CellId, number>;           // Latency to other nodes
  bandwidth: number;                       // Available bandwidth
  reliability: number;                     // Connection reliability
  activity: number;                        // Activity level
}

export interface NetworkEdge {
  from: CellId;
  to: CellId;
  weight: number;                          // Connection strength
  latency: number;
  bandwidth: number;
  reliability: number;
}

// Collaboration protocols
export interface CellProtocol {
  name: string;
  version: string;
  pattern: CollaborationPattern;
  messages: ProtocolMessage[];
  handlers: Map<string, MessageHandler>;
  stateMachine?: ProtocolStateMachine;
}

export interface ProtocolMessage {
  type: string;
  schema: MessageSchema;
  direction: 'request' | 'response' | 'notification';
  timeout?: number;
}

export interface MessageSchema {
  required: string[];
  properties: Record<string, any>;
  validate: (message: any) => boolean;
}

export type MessageHandler = (
  message: CellMessage,
  context: CollaborationContext
) => Promise<CellMessage | void>;

export interface ProtocolStateMachine {
  states: string[];
  initialState: string;
  transitions: ProtocolTransition[];
}

export interface ProtocolTransition {
  from: string;
  to: string;
  message: string;
  condition?: (context: CollaborationContext) => boolean;
}

// Collaboration context
export interface CollaborationContext {
  localCell: CellContext;
  remoteCells: Map<CellId, RemoteCellInfo>;
  sharedGoal?: Goal;
  protocol: CellProtocol;
  session: CollaborationSession;
}

export interface RemoteCellInfo {
  id: CellId;
  type: CellType;
  capabilities: CellCapability[];
  lastSeen: number;
  reputation: number;
  trustLevel: number;
}

export interface CollaborationSession {
  id: string;
  startTime: number;
  participants: Set<CellId>;
  state: SessionState;
  history: SessionEvent[];
}

export enum SessionState {
  INITIATING = 'initiating',
  NEGOTIATING = 'negotiating',
  ACTIVE = 'active',
  COMPLETING = 'completing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export interface SessionEvent {
  timestamp: number;
  type: string;
  cellId: CellId;
  data: any;
}

// Colony formation
export interface CellColony {
  id: string;
  name: string;
  purpose: string;
  members: Map<CellId, ColonyMember>;
  structure: ColonyStructure;
  governance: GovernanceModel;
  sharedGoals: Goal[];
  sharedKnowledge: ColonyKnowledge;
}

export interface ColonyMember {
  cellId: CellId;
  joinedAt: number;
  role: ColonyRole;
  contribution: number;
  reputation: number;
  specializations: string[];
}

export enum ColonyRole {
  FOUNDER = 'founder',
  COORDINATOR = 'coordinator',
  WORKER = 'worker',
  SPECIALIST = 'specialist',
  SCOUT = 'scout',
  GUARDIAN = 'guardian'
}

export interface ColonyStructure {
  type: 'flat' | 'hierarchical' | 'modular' | 'adaptive';
  subgroups: Map<string, Subgroup>;
  connections: ColonyConnection[];
}

export interface Subgroup {
  id: string;
  name: string;
  purpose: string;
  members: Set<CellId>;
  coordinator?: CellId;
}

export interface ColonyConnection {
  from: string;                            // Subgroup ID
  to: string;                              // Subgroup ID
  type: 'coordination' | 'data' | 'resource';
  strength: number;
}

export interface GovernanceModel {
  type: 'democratic' | 'meritocratic' | 'consensus' | 'delegated';
  rules: GovernanceRule[];
  decisionProcess: DecisionProcess;
}

export interface GovernanceRule {
  id: string;
  description: string;
  enforcement: 'strict' | 'flexible' | 'advisory';
  violations: ViolationHandler;
}

export interface ViolationHandler {
  detect: (member: ColonyMember, action: any) => boolean;
  handle: (violation: Violation) => Promise<ViolationResolution>;
}

export interface Violation {
  memberId: CellId;
  ruleId: string;
  severity: 'minor' | 'major' | 'critical';
  evidence: any;
}

export interface ViolationResolution {
  action: 'warning' | 'penalty' | 'suspension' | 'expulsion';
  duration?: number;
  conditions?: string[];
}

export interface DecisionProcess {
  proposalSubmission: ProposalRules;
  voting: VotingRules;
  implementation: ImplementationRules;
}

export interface ProposalRules {
  minReputation: number;
  requiredSupport: number;                 // % of members
  reviewPeriod: number;                    // ms
}

export interface VotingRules {
  mechanism: 'simple-majority' | 'super-majority' | 'consensus' | 'quadratic';
  quorum: number;                          // % required
  duration: number;                        // ms
  weightByReputation: boolean;
}

export interface ImplementationRules {
  gracePeriod: number;                     // ms before implementation
  rollbackWindow: number;                  // ms to rollback
  minParticipation: number;                // % required
}

export interface ColonyKnowledge {
  patterns: Map<string, Pattern>;
  strategies: Map<string, Strategy>;
  experiences: SharedExperience[];
  insights: CollectiveInsight[];
}

export interface SharedExperience {
  id: string;
  contributors: Set<CellId>;
  timestamp: number;
  description: string;
  outcome: 'success' | 'failure' | 'mixed';
  learnings: string[];
}

export interface CollectiveInsight {
  id: string;
  type: 'discovery' | 'optimization' | 'warning' | 'opportunity';
  confidence: number;
  evidence: string[];
  implications: string[];
}

// Marketplace exchange
export interface CellMarketplace {
  id: string;
  name: string;
  currency: MarketplaceCurrency;
  listings: Map<string, CapabilityListing>;
  requests: Map<string, CapabilityRequest>;
  transactions: Transaction[];
  reputation: ReputationSystem;
}

export interface MarketplaceCurrency {
  type: 'resource' | 'reputation' | 'token' | 'barter';
  unit: string;
  exchangeRates?: Map<string, number>;
}

export interface CapabilityListing {
  id: string;
  providerId: CellId;
  capability: CellCapability;
  price: number;
  availability: Availability;
  terms: Terms;
  rating: number;
}

export interface CapabilityRequest {
  id: string;
  requesterId: CellId;
  capability: Partial<CellCapability>;
  budget: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  duration: number;
  requirements: string[];
}

export interface Availability {
  schedule: AvailabilityWindow[];
  currentLoad: number;
  maxConcurrent: number;
}

export interface AvailabilityWindow {
  start: number;
  end: number;
  capacity: number;
}

export interface Terms {
  sla: ServiceLevelAgreement;
  payment: PaymentTerms;
  penalties: Penalty[];
}

export interface ServiceLevelAgreement {
  availability: number;                    // % uptime
  responseTime: number;                    // ms
  successRate: number;                     // %
}

export interface PaymentTerms {
  model: 'prepaid' | 'postpaid' | 'subscription' | 'pay-per-use';
  schedule: 'immediate' | 'net-30' | 'milestone';
  refundPolicy: string;
}

export interface Penalty {
  condition: string;
  amount: number;
  enforcement: 'automatic' | 'arbitrated';
}

export interface Transaction {
  id: string;
  timestamp: number;
  buyer: CellId;
  seller: CellId;
  listing: string;
  amount: number;
  status: TransactionStatus;
  feedback?: TransactionFeedback;
}

export enum TransactionStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  DISPUTED = 'disputed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled'
}

export interface TransactionFeedback {
  rating: number;                          // 1-5
  comment: string;
  issues: string[];
  wouldRepeat: boolean;
}

export interface ReputationSystem {
  scores: Map<CellId, ReputationScore>;
  calculate: (cellId: CellId) => number;
  update: (transaction: Transaction) => void;
}

export interface ReputationScore {
  overall: number;
  reliability: number;
  quality: number;
  responsiveness: number;
  fairness: number;
  history: ReputationEvent[];
}

export interface ReputationEvent {
  timestamp: number;
  type: 'positive' | 'negative' | 'neutral';
  impact: number;
  source: CellId;
  reason: string;
}

// Consensus mechanisms
export interface ConsensusProtocol {
  type: ConsensusType;
  participants: Set<CellId>;
  propose: (proposal: Proposal) => Promise<ProposalResult>;
  vote: (proposalId: string, vote: Vote) => Promise<void>;
  finalize: (proposalId: string) => Promise<ConsensusResult>;
}

export enum ConsensusType {
  RAFT = 'raft',                          // Leader-based
  PBFT = 'pbft',                          // Byzantine fault tolerant
  POW = 'pow',                            // Proof of work
  POS = 'pos',                            // Proof of stake
  AVALANCHE = 'avalanche'                  // Probabilistic
}

export interface Proposal {
  id: string;
  proposer: CellId;
  type: string;
  content: any;
  justification: string;
  deadline: number;
}

export interface ProposalResult {
  accepted: boolean;
  proposalId: string;
  reason?: string;
}

export interface Vote {
  voter: CellId;
  choice: 'approve' | 'reject' | 'abstain';
  weight: number;
  reason?: string;
}

export interface ConsensusResult {
  proposalId: string;
  decision: 'approved' | 'rejected' | 'no-consensus';
  votes: Vote[];
  participation: number;
  timestamp: number;
}

// Collaboration interfaces
export interface ICollaborationManager {
  discover(filters?: DiscoveryFilter[]): Promise<CellAnnouncement[]>;
  connect(cellId: CellId): Promise<boolean>;
  collaborate(goal: Goal, participants: CellId[]): Promise<CollaborationResult>;
  joinColony(colonyId: string): Promise<boolean>;
  createColony(config: ColonyConfig): Promise<CellColony>;
  listCapability(capability: CellCapability, terms: Terms): Promise<string>;
  requestCapability(request: CapabilityRequest): Promise<Transaction[]>;
}

export interface CollaborationResult {
  success: boolean;
  sessionId: string;
  outcome: any;
  contributions: Map<CellId, Contribution>;
  learnings: string[];
}

export interface Contribution {
  cellId: CellId;
  actions: any[];
  value: number;
  cost: number;
}

export interface ColonyConfig {
  name: string;
  purpose: string;
  structure: ColonyStructure;
  governance: GovernanceModel;
  admission: AdmissionPolicy;
}

export interface AdmissionPolicy {
  open: boolean;
  requirements: AdmissionRequirement[];
  approval: 'automatic' | 'vote' | 'coordinator';
}

export interface AdmissionRequirement {
  type: 'capability' | 'reputation' | 'resource' | 'goal-alignment';
  criteria: any;
  weight: number;
}