import { BaseAgent, AgentMessage, Decision } from '../agents/founding/types';
import { CommunicationBus } from './communication-bus';

export interface ProtocolPattern {
  name: string;
  description: string;
  execute: (context: ProtocolContext) => Promise<any>;
}

export interface ProtocolContext {
  bus: CommunicationBus;
  initiator: BaseAgent;
  participants: BaseAgent[];
  topic: string;
  data?: any;
}

export class CommunicationProtocol {
  private patterns: Map<string, ProtocolPattern> = new Map();
  
  constructor(private bus: CommunicationBus) {
    this.initializePatterns();
  }
  
  private initializePatterns(): void {
    this.patterns.set('design-circle', {
      name: 'Design Circle',
      description: 'Structured deliberation for major architectural decisions',
      execute: this.executeDesignCircle.bind(this)
    });
    
    this.patterns.set('problem-swarm', {
      name: 'Problem-Solving Swarm',
      description: 'Self-organizing agents tackle complex challenges',
      execute: this.executeProblemSwarm.bind(this)
    });
    
    this.patterns.set('code-review', {
      name: 'Code Review',
      description: 'Structured review of code changes',
      execute: this.executeCodeReview.bind(this)
    });
    
    this.patterns.set('knowledge-propagation', {
      name: 'Knowledge Propagation',
      description: 'Asynchronous pattern and learning distribution',
      execute: this.executeKnowledgePropagation.bind(this)
    });
    
    this.patterns.set('ambient-awareness', {
      name: 'Ambient Awareness',
      description: 'Passive monitoring and learning',
      execute: this.executeAmbientAwareness.bind(this)
    });
  }
  
  async executePattern(
    patternName: string,
    context: ProtocolContext
  ): Promise<any> {
    const pattern = this.patterns.get(patternName);
    if (!pattern) {
      throw new Error(`Unknown protocol pattern: ${patternName}`);
    }
    
    return await pattern.execute(context);
  }
  
  private async executeDesignCircle(context: ProtocolContext): Promise<Decision> {
    const { bus, initiator, participants, topic, data } = context;
    
    const proposal: AgentMessage = {
      id: `design-circle-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: initiator.id,
      toAgent: 'all',
      type: 'proposal',
      content: {
        topic,
        proposal: data,
        requestType: 'design-deliberation'
      },
      requiresResponse: true,
      priority: 'high'
    };
    
    await bus.sendMessage(proposal);
    
    const responses = await this.collectResponses(bus, proposal.id, participants.length - 1);
    
    const guidingCircle = participants.filter(p => 
      ['system-architect', 'ethics-guardian', 'learning-coordinator'].includes(p.id)
    );
    
    const deliberation = await this.facilitateDeliberation(guidingCircle, responses);
    
    const decision = await this.synthesizeDecision(initiator, deliberation, responses);
    
    await this.broadcastDecision(bus, decision);
    
    return decision;
  }
  
  private async executeProblemSwarm(context: ProtocolContext): Promise<any> {
    const { bus, initiator, topic, data } = context;
    
    const problem: AgentMessage = {
      id: `swarm-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: initiator.id,
      toAgent: 'all',
      type: 'query',
      content: {
        problem: topic,
        complexity: data?.complexity || 'high',
        urgency: data?.urgency || 'normal'
      },
      priority: data?.urgency || 'normal'
    };
    
    await bus.sendMessage(problem);
    
    const interestedAgents = await this.identifyInterestedAgents(bus, problem);
    
    const swarm = await this.formSwarm(interestedAgents, problem);
    
    const solutions = await this.parallelExploration(swarm, problem);
    
    const synthesis = await this.synthesizeSolutions(solutions, swarm);
    
    await this.dissolveSwarm(bus, swarm, synthesis);
    
    return synthesis;
  }
  
  private async executeCodeReview(context: ProtocolContext): Promise<any> {
    const { bus, initiator, data } = context;
    
    if (!data?.code) {
      throw new Error('Code review requires code data');
    }
    
    const reviewRequest: AgentMessage = {
      id: `review-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: initiator.id,
      toAgent: 'all',
      type: 'review',
      content: {
        code: data.code,
        context: data.context,
        changes: data.changes
      },
      requiresResponse: true,
      priority: 'normal'
    };
    
    await bus.sendMessage(reviewRequest);
    
    const requiredReviewers = ['code-builder', 'test-builder', 'ethics-guardian']
      .filter(id => id !== initiator.id);
    
    const reviews = await this.collectReviews(bus, reviewRequest.id, requiredReviewers);
    
    const approval = this.determineApproval(reviews);
    
    if (!approval.approved) {
      const improvements = await this.facilitateIterativeImprovement(
        bus,
        initiator,
        reviews
      );
      return improvements;
    }
    
    return approval;
  }
  
  private async executeKnowledgePropagation(context: ProtocolContext): Promise<void> {
    const { bus, initiator, data } = context;
    
    if (!data?.knowledge) {
      throw new Error('Knowledge propagation requires knowledge data');
    }
    
    const knowledgeUpdate: AgentMessage = {
      id: `knowledge-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: initiator.id,
      toAgent: 'all',
      type: 'knowledge',
      content: {
        knowledge: data.knowledge,
        category: data.category || 'general',
        confidence: data.confidence || 0.8
      },
      priority: 'low'
    };
    
    await bus.sendMessage(knowledgeUpdate);
    
    bus.subscribe('knowledge', async (message) => {
      if (message.content.category === 'pattern') {
        await this.validatePattern(message);
      }
    });
  }
  
  private async executeAmbientAwareness(context: ProtocolContext): Promise<void> {
    const { bus } = context;
    
    bus.subscribe('all', (message) => {
      this.updateAmbientKnowledge(message);
    });
    
    setInterval(async () => {
      const insights = await this.extractAmbientInsights();
      if (insights.length > 0) {
        await this.shareAmbientLearning(bus, insights);
      }
    }, 60000);
  }
  
  private async collectResponses(
    bus: CommunicationBus,
    requestId: string,
    expectedCount: number,
    timeout: number = 5000
  ): Promise<AgentMessage[]> {
    const responses: AgentMessage[] = [];
    const startTime = Date.now();
    
    return new Promise((resolve) => {
      const checkResponses = setInterval(() => {
        const history = bus.getMessageHistory({
          type: 'response'
        });
        
        const relevantResponses = history.filter(msg => 
          msg.content.inResponseTo === requestId
        );
        
        if (relevantResponses.length >= expectedCount || 
            Date.now() - startTime > timeout) {
          clearInterval(checkResponses);
          resolve(relevantResponses);
        }
      }, 100);
    });
  }
  
  private async facilitateDeliberation(
    guidingCircle: BaseAgent[],
    responses: AgentMessage[]
  ): Promise<any> {
    const perspectives = responses.map(r => ({
      agent: r.fromAgent,
      content: r.content
    }));
    
    return {
      consensus: this.findConsensus(perspectives),
      conflicts: this.identifyConflicts(perspectives),
      synthesis: this.synthesizePerspectives(perspectives)
    };
  }
  
  private async synthesizeDecision(
    initiator: BaseAgent,
    deliberation: any,
    responses: AgentMessage[]
  ): Promise<Decision> {
    return initiator.collaborate([], JSON.stringify({
      deliberation,
      responses: responses.map(r => r.content)
    }));
  }
  
  private async broadcastDecision(bus: CommunicationBus, decision: Decision): Promise<void> {
    const announcement: AgentMessage = {
      id: `decision-announcement-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: 'system',
      toAgent: 'all',
      type: 'decision',
      content: decision,
      priority: 'high'
    };
    
    await bus.sendMessage(announcement);
  }
  
  private async identifyInterestedAgents(
    bus: CommunicationBus,
    problem: AgentMessage
  ): Promise<string[]> {
    return ['system-architect', 'code-builder'];
  }
  
  private async formSwarm(agents: string[], problem: AgentMessage): Promise<any> {
    return {
      id: `swarm-${problem.id}`,
      agents,
      problem: problem.content,
      formation: new Date()
    };
  }
  
  private async parallelExploration(swarm: any, problem: AgentMessage): Promise<any[]> {
    return swarm.agents.map((agent: string) => ({
      agent,
      solution: `Solution from ${agent}`
    }));
  }
  
  private async synthesizeSolutions(solutions: any[], swarm: any): Promise<any> {
    return {
      swarmId: swarm.id,
      synthesis: 'Combined solution',
      contributors: solutions.map(s => s.agent)
    };
  }
  
  private async dissolveSwarm(bus: CommunicationBus, swarm: any, result: any): Promise<void> {
    const dissolution: AgentMessage = {
      id: `swarm-dissolve-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: 'system',
      toAgent: 'all',
      type: 'knowledge',
      content: {
        swarmResult: result,
        swarmId: swarm.id
      }
    };
    
    await bus.sendMessage(dissolution);
  }
  
  private async collectReviews(
    bus: CommunicationBus,
    requestId: string,
    reviewers: string[]
  ): Promise<AgentMessage[]> {
    return this.collectResponses(bus, requestId, reviewers.length, 10000);
  }
  
  private determineApproval(reviews: AgentMessage[]): any {
    const approvals = reviews.filter(r => r.content.approval === true);
    return {
      approved: approvals.length === reviews.length,
      approvalCount: approvals.length,
      totalReviews: reviews.length
    };
  }
  
  private async facilitateIterativeImprovement(
    bus: CommunicationBus,
    initiator: BaseAgent,
    reviews: AgentMessage[]
  ): Promise<any> {
    const improvements = reviews
      .filter(r => r.content.suggestions)
      .flatMap(r => r.content.suggestions);
    
    return {
      requiredImprovements: improvements,
      nextSteps: 'Implement suggestions and resubmit'
    };
  }
  
  private async validatePattern(message: AgentMessage): Promise<void> {
    // Pattern validation logic
  }
  
  private updateAmbientKnowledge(message: AgentMessage): void {
    // Update ambient knowledge store
  }
  
  private async extractAmbientInsights(): Promise<any[]> {
    return [];
  }
  
  private async shareAmbientLearning(bus: CommunicationBus, insights: any[]): Promise<void> {
    // Share ambient learning insights
  }
  
  private findConsensus(perspectives: any[]): any {
    return { level: 'high', areas: ['architecture', 'approach'] };
  }
  
  private identifyConflicts(perspectives: any[]): any[] {
    return [];
  }
  
  private synthesizePerspectives(perspectives: any[]): any {
    return { unified: true, approach: 'balanced' };
  }
}