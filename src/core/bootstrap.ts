import { createFoundingAgents } from '../agents/founding';
import { CommunicationBus, CommunicationProtocol } from '../communication';
import { SessionManager } from '../persistence';
import { BaseAgent, AgentMessage } from '../agents/founding/types';

export interface BootstrapConfig {
  sessionId?: string;
  persistencePath?: string;
  humanVision: string;
  ethicalFramework: {
    principles: string[];
    values: string[];
    boundaries: string[];
  };
  firstTask?: {
    objective: string;
    description: string;
    successCriteria: string[];
  };
}

export interface AISociety {
  agents: BaseAgent[];
  bus: CommunicationBus;
  protocol: CommunicationProtocol;
  sessionManager: SessionManager;
  active: boolean;
  
  start(): Promise<void>;
  stop(): Promise<void>;
  sendMessage(message: AgentMessage): Promise<void>;
  executeProtocol(pattern: string, context: any): Promise<any>;
  getStatus(): AISocietyStatus;
}

export interface AISocietyStatus {
  active: boolean;
  agentCount: number;
  messagesExchanged: number;
  patternsDiscovered: number;
  learningsGenerated: number;
  currentTasks: any[];
}

export class AISocietyBootstrap {
  private config: BootstrapConfig;
  
  constructor(config: BootstrapConfig) {
    this.config = {
      sessionId: config.sessionId || `session-${Date.now()}`,
      persistencePath: config.persistencePath || './ai-society-data',
      ...config
    };
  }
  
  async initializeAISociety(): Promise<AISociety> {
    console.log('🚀 Initializing AI Society...');
    
    const sessionManager = new SessionManager({
      sessionId: this.config.sessionId!,
      persistencePath: this.config.persistencePath!,
      autoSaveEnabled: true,
      autoSaveInterval: 300000
    });
    
    console.log('📦 Creating founding agents...');
    const founders = await createFoundingAgents();
    
    console.log('🧠 Initializing agent memories with vision and ethics...');
    await this.initializeAgentMemories(founders);
    
    console.log('🌐 Starting session...');
    const session = await sessionManager.startSession(
      this.config.sessionId!,
      founders,
      true
    );
    
    const protocol = new CommunicationProtocol(session.communicationBus);
    
    console.log('🤝 Establishing initial communication...');
    await this.establishInitialCommunication(session.communicationBus, founders);
    
    const society: AISociety = {
      agents: founders,
      bus: session.communicationBus,
      protocol,
      sessionManager,
      active: true,
      
      async start() {
        this.active = true;
        console.log('✨ AI Society is now active!');
        
        if (this.config.firstTask) {
          await this.assignFirstTask();
        }
      },
      
      async stop() {
        this.active = false;
        await sessionManager.endSession();
        console.log('🛑 AI Society session ended.');
      },
      
      async sendMessage(message: AgentMessage) {
        await session.communicationBus.sendMessage(message);
      },
      
      async executeProtocol(pattern: string, context: any) {
        return await protocol.executePattern(pattern, {
          bus: session.communicationBus,
          initiator: founders[0],
          participants: founders,
          topic: context.topic,
          data: context.data
        });
      },
      
      getStatus(): AISocietyStatus {
        const sessionState = sessionManager.getActiveSession();
        return {
          active: this.active,
          agentCount: founders.length,
          messagesExchanged: sessionState?.statistics.messagesExchanged || 0,
          patternsDiscovered: sessionState?.statistics.patternsDiscovered || 0,
          learningsGenerated: sessionState?.statistics.learningsGenerated || 0,
          currentTasks: []
        };
      }
    };
    
    await this.bindFirstTask(society);
    
    return society;
  }
  
  private async initializeAgentMemories(agents: BaseAgent[]): Promise<void> {
    for (const agent of agents) {
      agent.memory.longTerm.set('human-vision', this.config.humanVision);
      agent.memory.longTerm.set('ethical-framework', this.config.ethicalFramework);
      
      if (agent.id === 'ethics-guardian') {
        agent.memory.longTerm.set('ethicalFramework', {
          ...this.config.ethicalFramework,
          authority: 'veto',
          responsibility: 'protect human values'
        });
      }
      
      if (agent.id === 'system-architect') {
        agent.memory.longTerm.set('architectural-vision', {
          goal: 'Build autonomous living systems',
          approach: 'Cellular, self-improving architecture',
          constraints: 'Must align with human vision'
        });
      }
    }
  }
  
  private async establishInitialCommunication(
    bus: CommunicationBus,
    agents: BaseAgent[]
  ): Promise<void> {
    const introductionMessage: AgentMessage = {
      id: 'society-introduction',
      timestamp: new Date(),
      fromAgent: 'system',
      toAgent: 'all',
      type: 'knowledge',
      content: {
        type: 'society-formation',
        vision: this.config.humanVision,
        participants: agents.map(a => ({ id: a.id, name: a.name })),
        objective: 'Begin building living systems together'
      },
      priority: 'high'
    };
    
    await bus.sendMessage(introductionMessage);
    
    for (const agent of agents) {
      const selfIntroduction: AgentMessage = {
        id: `intro-${agent.id}`,
        timestamp: new Date(),
        fromAgent: agent.id,
        toAgent: 'all',
        type: 'knowledge',
        content: {
          type: 'agent-introduction',
          capabilities: agent.capabilities,
          readyToCollaborate: true
        }
      };
      
      await bus.sendMessage(selfIntroduction);
    }
  }
  
  private async bindFirstTask(society: AISociety): Promise<void> {
    if (!this.config.firstTask) {
      this.config.firstTask = {
        objective: 'Design and build first autonomous cell',
        description: 'Create a self-contained unit that can sense, decide, act, and learn',
        successCriteria: [
          'Cell can operate autonomously',
          'Cell includes learning capabilities',
          'Cell follows architectural patterns',
          'Cell aligns with ethical framework'
        ]
      };
    }
    
    society.assignFirstTask = async () => {
      const taskProposal: AgentMessage = {
        id: 'first-task',
        timestamp: new Date(),
        fromAgent: 'human-guide',
        toAgent: 'system-architect',
        type: 'proposal',
        content: {
          task: this.config.firstTask,
          approach: 'Collaborative design and implementation',
          timeline: 'Work at sustainable pace'
        },
        requiresResponse: true,
        priority: 'high'
      };
      
      await society.sendMessage(taskProposal);
      
      const decision = await society.executeProtocol('design-circle', {
        topic: 'First Autonomous Cell Design',
        data: this.config.firstTask
      });
      
      console.log('🎯 First task assigned and design session initiated!');
      
      return decision;
    };
  }
}

export async function bootstrapAISociety(config: BootstrapConfig): Promise<AISociety> {
  const bootstrap = new AISocietyBootstrap(config);
  const society = await bootstrap.initializeAISociety();
  await society.start();
  return society;
}