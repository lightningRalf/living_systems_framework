import { AgentMessage, BaseAgent } from '../agents/founding/types';

export interface CommunicationChannel {
  name: string;
  type: 'synchronous' | 'asynchronous';
  participants: string[];
  purpose: string;
}

export interface MessageQueue {
  urgent: AgentMessage[];
  high: AgentMessage[];
  normal: AgentMessage[];
  low: AgentMessage[];
}

export class CommunicationBus {
  private agents: Map<string, BaseAgent> = new Map();
  private channels: Map<string, CommunicationChannel> = new Map();
  private messageQueues: Map<string, MessageQueue> = new Map();
  private messageHistory: AgentMessage[] = [];
  private eventListeners: Map<string, ((message: AgentMessage) => void)[]> = new Map();
  
  constructor() {
    this.initializeChannels();
  }
  
  private initializeChannels(): void {
    const channels: CommunicationChannel[] = [
      {
        name: 'design-circle',
        type: 'synchronous',
        participants: ['all'],
        purpose: 'Major architectural decisions'
      },
      {
        name: 'build-coordination',
        type: 'asynchronous',
        participants: ['code-builder', 'test-builder', 'integration-builder'],
        purpose: 'Development coordination'
      },
      {
        name: 'knowledge-sharing',
        type: 'asynchronous',
        participants: ['all'],
        purpose: 'Pattern and learning propagation'
      },
      {
        name: 'ethics-review',
        type: 'synchronous',
        participants: ['ethics-guardian', 'requesting-agent'],
        purpose: 'Ethical validation'
      }
    ];
    
    channels.forEach(channel => {
      this.channels.set(channel.name, channel);
    });
  }
  
  registerAgent(agent: BaseAgent): void {
    this.agents.set(agent.id, agent);
    this.messageQueues.set(agent.id, {
      urgent: [],
      high: [],
      normal: [],
      low: []
    });
  }
  
  unregisterAgent(agentId: string): void {
    this.agents.delete(agentId);
    this.messageQueues.delete(agentId);
  }
  
  async sendMessage(message: AgentMessage): Promise<void> {
    this.messageHistory.push(message);
    
    if (message.toAgent === 'all') {
      await this.broadcast(message);
    } else {
      await this.directMessage(message);
    }
    
    this.notifyListeners(message);
  }
  
  private async broadcast(message: AgentMessage): Promise<void> {
    const promises = Array.from(this.agents.values())
      .filter(agent => agent.id !== message.fromAgent)
      .map(agent => this.deliverMessage(agent, message));
    
    await Promise.all(promises);
  }
  
  private async directMessage(message: AgentMessage): Promise<void> {
    const targetAgent = this.agents.get(message.toAgent);
    if (targetAgent) {
      await this.deliverMessage(targetAgent, message);
    } else {
      console.warn(`Agent ${message.toAgent} not found`);
    }
  }
  
  private async deliverMessage(agent: BaseAgent, message: AgentMessage): Promise<void> {
    const priority = message.priority || 'normal';
    const queue = this.messageQueues.get(agent.id);
    
    if (queue) {
      queue[priority].push(message);
    }
    
    if (priority === 'urgent' || message.requiresResponse) {
      const response = await agent.processMessage(message);
      if (response) {
        await this.sendMessage(response);
      }
    }
  }
  
  async processMessageQueues(): Promise<void> {
    for (const [agentId, queue] of this.messageQueues.entries()) {
      const agent = this.agents.get(agentId);
      if (!agent) continue;
      
      await this.processQueue(agent, queue.urgent);
      await this.processQueue(agent, queue.high);
      await this.processQueue(agent, queue.normal);
      await this.processQueue(agent, queue.low);
    }
  }
  
  private async processQueue(agent: BaseAgent, messages: AgentMessage[]): Promise<void> {
    while (messages.length > 0) {
      const message = messages.shift();
      if (message) {
        const response = await agent.processMessage(message);
        if (response) {
          await this.sendMessage(response);
        }
      }
    }
  }
  
  async facilitateSynchronousDiscussion(
    channel: string,
    topic: string,
    initiator: string
  ): Promise<Map<string, any>> {
    const channelConfig = this.channels.get(channel);
    if (!channelConfig || channelConfig.type !== 'synchronous') {
      throw new Error(`Invalid synchronous channel: ${channel}`);
    }
    
    const participants = this.getChannelParticipants(channelConfig);
    const responses = new Map<string, any>();
    
    const initialMessage: AgentMessage = {
      id: `sync-${channel}-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: initiator,
      toAgent: 'all',
      type: 'proposal',
      content: { channel, topic },
      requiresResponse: true,
      priority: 'high'
    };
    
    for (const agent of participants) {
      if (agent.id !== initiator) {
        const response = await agent.processMessage(initialMessage);
        if (response) {
          responses.set(agent.id, response.content);
        }
      }
    }
    
    return responses;
  }
  
  private getChannelParticipants(channel: CommunicationChannel): BaseAgent[] {
    if (channel.participants.includes('all')) {
      return Array.from(this.agents.values());
    }
    
    return channel.participants
      .map(id => this.agents.get(id))
      .filter(agent => agent !== undefined) as BaseAgent[];
  }
  
  subscribe(event: string, callback: (message: AgentMessage) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)?.push(callback);
  }
  
  private notifyListeners(message: AgentMessage): void {
    const listeners = this.eventListeners.get(message.type) || [];
    listeners.forEach(callback => callback(message));
    
    const allListeners = this.eventListeners.get('all') || [];
    allListeners.forEach(callback => callback(message));
  }
  
  getMessageHistory(filter?: {
    fromAgent?: string;
    toAgent?: string;
    type?: string;
    startTime?: Date;
    endTime?: Date;
  }): AgentMessage[] {
    return this.messageHistory.filter(message => {
      if (filter?.fromAgent && message.fromAgent !== filter.fromAgent) return false;
      if (filter?.toAgent && message.toAgent !== filter.toAgent) return false;
      if (filter?.type && message.type !== filter.type) return false;
      if (filter?.startTime && message.timestamp < filter.startTime) return false;
      if (filter?.endTime && message.timestamp > filter.endTime) return false;
      return true;
    });
  }
  
  getAgentMessageQueue(agentId: string): MessageQueue | undefined {
    return this.messageQueues.get(agentId);
  }
  
  clearMessageQueue(agentId: string, priority?: keyof MessageQueue): void {
    const queue = this.messageQueues.get(agentId);
    if (queue) {
      if (priority) {
        queue[priority] = [];
      } else {
        queue.urgent = [];
        queue.high = [];
        queue.normal = [];
        queue.low = [];
      }
    }
  }
}