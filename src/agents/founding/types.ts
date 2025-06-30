export interface AgentCapabilities {
  primaryRole: string;
  responsibilities: string[];
  collaborationPatterns: string[];
  decisionWeight: 'high' | 'medium' | 'low' | 'veto';
  specializations?: string[];
}

export interface AgentMessage {
  id: string;
  timestamp: Date;
  fromAgent: string;
  toAgent: string | 'all';
  type: 'proposal' | 'review' | 'decision' | 'knowledge' | 'query' | 'response';
  content: any;
  requiresResponse?: boolean;
  priority?: 'urgent' | 'high' | 'normal' | 'low';
}

export interface AgentMemory {
  shortTerm: Map<string, any>;
  longTerm: Map<string, any>;
  patterns: Map<string, Pattern>;
  learnings: Learning[];
}

export interface Pattern {
  id: string;
  name: string;
  context: string;
  solution: string;
  consequences: string[];
  applicability: number;
  successRate: number;
}

export interface Learning {
  id: string;
  timestamp: Date;
  context: string;
  observation: string;
  insight: string;
  impact: 'high' | 'medium' | 'low';
}

export interface Decision {
  id: string;
  proposal: string;
  analysis: Map<string, any>;
  ethicsValidation: boolean;
  consensus: boolean;
  implementation: string;
  rationale: string;
}

export interface BaseAgent {
  id: string;
  name: string;
  capabilities: AgentCapabilities;
  memory: AgentMemory;
  
  initialize(): Promise<void>;
  processMessage(message: AgentMessage): Promise<AgentMessage | void>;
  collaborate(agents: BaseAgent[], topic: string): Promise<Decision>;
  learn(experience: any): Promise<Learning>;
  share(knowledge: any): Promise<void>;
}