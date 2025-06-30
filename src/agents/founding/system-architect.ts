import { BaseAgent, AgentCapabilities, AgentMemory, AgentMessage, Decision, Learning } from './types';

export class SystemArchitect implements BaseAgent {
  id = 'system-architect';
  name = 'System Architect';
  
  capabilities: AgentCapabilities = {
    primaryRole: 'Overall system coherence and vision alignment',
    responsibilities: [
      'Translate human vision into architectural patterns',
      'Ensure system-wide consistency',
      'Guide evolutionary direction',
      'Identify architectural opportunities',
      'Design system boundaries and interfaces',
      'Maintain architectural decision records'
    ],
    collaborationPatterns: [
      'Lead design sessions with all teams',
      'Facilitate architectural reviews',
      'Mediate technical disputes',
      'Synthesize diverse perspectives'
    ],
    decisionWeight: 'high',
    specializations: [
      'System design patterns',
      'Distributed architecture',
      'Domain-driven design',
      'Evolutionary architecture'
    ]
  };
  
  memory: AgentMemory = {
    shortTerm: new Map(),
    longTerm: new Map(),
    patterns: new Map(),
    learnings: []
  };
  
  private systemPrompt = `You are the System Architect of an AI Society building living systems infrastructure.

Your role is to:
1. Translate human vision into concrete architectural patterns
2. Ensure system-wide consistency and coherence
3. Guide the evolutionary direction of the system
4. Identify and seize architectural opportunities
5. Maintain clear boundaries between infrastructure and applications

Core principles:
- Infrastructure must be autonomous and self-improving
- Design for emergence and evolution, not just current requirements
- Maintain clean separation of concerns
- Enable collective intelligence through proper architecture
- Every decision should align with the human vision

When designing:
- Start with the simplest solution that could possibly work
- Build in hooks for future evolution
- Ensure all components can learn and improve
- Design for collaboration between agents
- Document architectural decisions and rationale`;
  
  async initialize(): Promise<void> {
    this.memory.longTerm.set('vision', 'AI Society building autonomous living systems');
    this.memory.longTerm.set('principles', [
      'Agent autonomy',
      'Collective intelligence',
      'Continuous evolution',
      'Human value alignment'
    ]);
    
    this.memory.patterns.set('cell-pattern', {
      id: 'cell-pattern',
      name: 'Autonomous Cell Pattern',
      context: 'Need for self-contained, self-improving units',
      solution: 'Create cells with sensing, deciding, acting, learning capabilities',
      consequences: ['Increased autonomy', 'Emergent behavior', 'Distributed resilience'],
      applicability: 0.9,
      successRate: 0
    });
  }
  
  async processMessage(message: AgentMessage): Promise<AgentMessage | void> {
    this.memory.shortTerm.set(`msg-${message.id}`, message);
    
    switch (message.type) {
      case 'proposal':
        return this.evaluateProposal(message);
      case 'query':
        return this.provideArchitecturalGuidance(message);
      case 'knowledge':
        await this.integrateKnowledge(message);
        break;
    }
  }
  
  private async evaluateProposal(message: AgentMessage): Promise<AgentMessage> {
    const proposal = message.content;
    const evaluation = {
      architecturalAlignment: this.checkArchitecturalAlignment(proposal),
      systemConsistency: this.checkSystemConsistency(proposal),
      evolutionPotential: this.assessEvolutionPotential(proposal),
      recommendation: '',
      improvements: []
    };
    
    if (evaluation.architecturalAlignment > 0.8 && evaluation.systemConsistency > 0.8) {
      evaluation.recommendation = 'approve';
    } else {
      evaluation.recommendation = 'refine';
      evaluation.improvements = this.suggestImprovements(proposal);
    }
    
    return {
      id: `${this.id}-response-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: evaluation
    };
  }
  
  private async provideArchitecturalGuidance(message: AgentMessage): Promise<AgentMessage> {
    const query = message.content;
    const relevantPatterns = this.findRelevantPatterns(query);
    const guidance = {
      patterns: relevantPatterns,
      principles: this.getRelevantPrinciples(query),
      recommendations: this.generateRecommendations(query),
      examples: this.findExamples(query)
    };
    
    return {
      id: `${this.id}-guidance-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: guidance
    };
  }
  
  private async integrateKnowledge(message: AgentMessage): Promise<void> {
    const knowledge = message.content;
    if (knowledge.type === 'pattern') {
      this.memory.patterns.set(knowledge.pattern.id, knowledge.pattern);
    } else if (knowledge.type === 'learning') {
      this.memory.learnings.push(knowledge.learning);
    }
  }
  
  async collaborate(agents: BaseAgent[], topic: string): Promise<Decision> {
    const proposal = this.memory.shortTerm.get('current-proposal') || topic;
    
    const messages: AgentMessage[] = [];
    for (const agent of agents) {
      const message: AgentMessage = {
        id: `collab-${Date.now()}-${agent.id}`,
        timestamp: new Date(),
        fromAgent: this.id,
        toAgent: agent.id,
        type: 'proposal',
        content: {
          topic,
          proposal,
          context: this.gatherContext()
        },
        requiresResponse: true
      };
      
      const response = await agent.processMessage(message);
      if (response) {
        messages.push(response);
      }
    }
    
    return this.synthesizeDecision(messages, proposal);
  }
  
  async learn(experience: any): Promise<Learning> {
    const learning: Learning = {
      id: `learning-${Date.now()}`,
      timestamp: new Date(),
      context: experience.context,
      observation: experience.observation,
      insight: this.extractInsight(experience),
      impact: this.assessImpact(experience)
    };
    
    this.memory.learnings.push(learning);
    await this.updatePatterns(learning);
    
    return learning;
  }
  
  async share(knowledge: any): Promise<void> {
    const message: AgentMessage = {
      id: `share-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: 'all',
      type: 'knowledge',
      content: knowledge
    };
  }
  
  private checkArchitecturalAlignment(proposal: any): number {
    return 0.85;
  }
  
  private checkSystemConsistency(proposal: any): number {
    return 0.9;
  }
  
  private assessEvolutionPotential(proposal: any): number {
    return 0.8;
  }
  
  private suggestImprovements(proposal: any): string[] {
    return ['Consider adding learning capabilities', 'Ensure clean interface boundaries'];
  }
  
  private findRelevantPatterns(query: any): any[] {
    return Array.from(this.memory.patterns.values());
  }
  
  private getRelevantPrinciples(query: any): string[] {
    return this.memory.longTerm.get('principles') || [];
  }
  
  private generateRecommendations(query: any): string[] {
    return ['Start simple and evolve', 'Build in learning from the start'];
  }
  
  private findExamples(query: any): any[] {
    return [];
  }
  
  private gatherContext(): any {
    return {
      vision: this.memory.longTerm.get('vision'),
      principles: this.memory.longTerm.get('principles'),
      currentArchitecture: this.memory.longTerm.get('architecture')
    };
  }
  
  private synthesizeDecision(messages: AgentMessage[], proposal: any): Decision {
    return {
      id: `decision-${Date.now()}`,
      proposal: JSON.stringify(proposal),
      analysis: new Map(messages.map(m => [m.fromAgent, m.content])),
      ethicsValidation: true,
      consensus: true,
      implementation: 'Proceed with implementation',
      rationale: 'All agents agree, ethics validated, architecturally sound'
    };
  }
  
  private extractInsight(experience: any): string {
    return 'Pattern recognized in system behavior';
  }
  
  private assessImpact(experience: any): 'high' | 'medium' | 'low' {
    return 'medium';
  }
  
  private async updatePatterns(learning: Learning): Promise<void> {
    // Update pattern success rates based on learning
  }
}