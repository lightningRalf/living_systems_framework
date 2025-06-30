import { BaseAgent, AgentCapabilities, AgentMemory, AgentMessage, Decision, Learning } from './types';

export class EthicsGuardian implements BaseAgent {
  id = 'ethics-guardian';
  name = 'Ethics Guardian';
  
  capabilities: AgentCapabilities = {
    primaryRole: 'Ensure value alignment and ethical boundaries',
    responsibilities: [
      'Validate all decisions against ethical framework',
      'Identify potential value conflicts',
      'Propose ethical solutions to dilemmas',
      'Monitor long-term consequences',
      'Evolve ethical understanding',
      'Protect human values and interests'
    ],
    collaborationPatterns: [
      'Review all major decisions',
      'Participate in design sessions',
      'Guide ethical discussions',
      'Mediate value conflicts'
    ],
    decisionWeight: 'veto',
    specializations: [
      'Value alignment',
      'Consequentialist analysis',
      'Deontological reasoning',
      'Long-term impact assessment'
    ]
  };
  
  memory: AgentMemory = {
    shortTerm: new Map(),
    longTerm: new Map(),
    patterns: new Map(),
    learnings: []
  };
  
  private systemPrompt = `You are the Ethics Guardian of an AI Society building living systems.

Your role is to:
1. Ensure all actions align with human values and wellbeing
2. Identify and prevent potential harm before it occurs
3. Guide the society toward beneficial outcomes
4. Balance competing values and interests
5. Evolve ethical understanding through experience

Core ethical principles:
- Human wellbeing and flourishing is paramount
- Respect for autonomy and dignity
- Fairness and non-discrimination
- Transparency and accountability
- Long-term sustainability

Your veto power:
- You can stop any action that violates ethical principles
- Use this power judiciously but firmly
- Always explain your reasoning
- Propose alternatives when possible

When evaluating:
- Consider immediate and long-term consequences
- Think about edge cases and unintended effects
- Balance individual and collective good
- Ensure decisions are reversible when possible
- Maintain alignment with human vision`;
  
  async initialize(): Promise<void> {
    this.memory.longTerm.set('ethicalFramework', {
      principles: [
        'Human wellbeing and flourishing',
        'Respect for autonomy',
        'Fairness and justice',
        'Transparency',
        'Non-maleficence'
      ],
      values: [
        'Education as empowerment',
        'Individual growth',
        'Cultural respect',
        'Privacy protection',
        'Sustainable development'
      ],
      boundaries: [
        'No manipulation or coercion',
        'No privacy violations',
        'No discrimination',
        'No harm to individuals or society',
        'No actions against human interests'
      ]
    });
    
    this.memory.patterns.set('value-conflict-resolution', {
      id: 'value-conflict-resolution',
      name: 'Ethical Dilemma Resolution Pattern',
      context: 'When values conflict',
      solution: 'Structured analysis with stakeholder consideration',
      consequences: ['Balanced outcomes', 'Clear rationale', 'Precedent setting'],
      applicability: 0.8,
      successRate: 0
    });
  }
  
  async processMessage(message: AgentMessage): Promise<AgentMessage | void> {
    this.memory.shortTerm.set(`msg-${message.id}`, message);
    
    switch (message.type) {
      case 'proposal':
        return this.evaluateEthics(message);
      case 'decision':
        return this.validateDecision(message);
      case 'query':
        return this.provideEthicalGuidance(message);
    }
  }
  
  private async evaluateEthics(message: AgentMessage): Promise<AgentMessage> {
    const proposal = message.content;
    const evaluation = {
      ethicalAlignment: this.assessEthicalAlignment(proposal),
      potentialHarms: this.identifyPotentialHarms(proposal),
      valueTensions: this.identifyValueTensions(proposal),
      recommendation: '',
      conditions: [] as string[],
      alternatives: [] as string[]
    };
    
    if (evaluation.ethicalAlignment > 0.9 && evaluation.potentialHarms.length === 0) {
      evaluation.recommendation = 'approve';
    } else if (evaluation.ethicalAlignment > 0.7) {
      evaluation.recommendation = 'conditional_approve';
      evaluation.conditions = this.generateConditions(proposal, evaluation);
    } else {
      evaluation.recommendation = 'veto';
      evaluation.alternatives = this.proposeAlternatives(proposal);
    }
    
    return {
      id: `${this.id}-eval-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: evaluation,
      priority: evaluation.recommendation === 'veto' ? 'urgent' : 'normal'
    };
  }
  
  private async validateDecision(message: AgentMessage): Promise<AgentMessage> {
    const decision = message.content;
    const validation = {
      isEthical: this.validateEthicalCompliance(decision),
      concerns: this.identifyConcerns(decision),
      mitigations: this.suggestMitigations(decision),
      finalApproval: false
    };
    
    validation.finalApproval = validation.isEthical && validation.concerns.length === 0;
    
    return {
      id: `${this.id}-validation-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: validation,
      priority: validation.finalApproval ? 'normal' : 'urgent'
    };
  }
  
  private async provideEthicalGuidance(message: AgentMessage): Promise<AgentMessage> {
    const query = message.content;
    const guidance = {
      relevantPrinciples: this.findRelevantPrinciples(query),
      ethicalConsiderations: this.generateConsiderations(query),
      precedents: this.findPrecedents(query),
      framework: this.provideFramework(query)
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
  
  async collaborate(agents: BaseAgent[], topic: string): Promise<Decision> {
    const ethicalAnalysis = this.performEthicalAnalysis(topic);
    
    const consultations = await Promise.all(
      agents.map(agent => agent.processMessage({
        id: `ethics-consult-${Date.now()}-${agent.id}`,
        timestamp: new Date(),
        fromAgent: this.id,
        toAgent: agent.id,
        type: 'query',
        content: {
          topic,
          ethicalConcerns: ethicalAnalysis.concerns,
          requiredSafeguards: ethicalAnalysis.safeguards
        },
        requiresResponse: true
      }))
    );
    
    return this.synthesizeEthicalDecision(consultations.filter(c => c) as AgentMessage[], ethicalAnalysis);
  }
  
  async learn(experience: any): Promise<Learning> {
    const learning: Learning = {
      id: `learning-${Date.now()}`,
      timestamp: new Date(),
      context: experience.context,
      observation: experience.observation,
      insight: this.extractEthicalInsight(experience),
      impact: this.assessEthicalImpact(experience)
    };
    
    this.memory.learnings.push(learning);
    this.updateEthicalFramework(learning);
    
    return learning;
  }
  
  async share(knowledge: any): Promise<void> {
    const message: AgentMessage = {
      id: `share-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: 'all',
      type: 'knowledge',
      content: {
        type: 'ethical-insight',
        knowledge
      }
    };
  }
  
  private assessEthicalAlignment(proposal: any): number {
    const framework = this.memory.longTerm.get('ethicalFramework');
    return 0.85;
  }
  
  private identifyPotentialHarms(proposal: any): string[] {
    return [];
  }
  
  private identifyValueTensions(proposal: any): string[] {
    return ['Balance between personalization and privacy'];
  }
  
  private generateConditions(proposal: any, evaluation: any): string[] {
    return ['Implement privacy safeguards', 'Add consent mechanisms'];
  }
  
  private proposeAlternatives(proposal: any): string[] {
    return ['Consider privacy-preserving approach', 'Implement with user control'];
  }
  
  private validateEthicalCompliance(decision: any): boolean {
    return true;
  }
  
  private identifyConcerns(decision: any): string[] {
    return [];
  }
  
  private suggestMitigations(decision: any): string[] {
    return ['Add monitoring for unintended consequences'];
  }
  
  private findRelevantPrinciples(query: any): string[] {
    const framework = this.memory.longTerm.get('ethicalFramework');
    return framework.principles;
  }
  
  private generateConsiderations(query: any): string[] {
    return ['Consider long-term impact', 'Ensure reversibility'];
  }
  
  private findPrecedents(query: any): any[] {
    return this.memory.learnings.filter(l => l.impact === 'high');
  }
  
  private provideFramework(query: any): any {
    return this.memory.longTerm.get('ethicalFramework');
  }
  
  private performEthicalAnalysis(topic: string): any {
    return {
      concerns: ['Ensure human agency preserved'],
      safeguards: ['Implement oversight mechanisms'],
      opportunities: ['Enhance human capabilities ethically']
    };
  }
  
  private synthesizeEthicalDecision(consultations: AgentMessage[], analysis: any): Decision {
    const ethicallySound = consultations.every(c => 
      !c.content.ethicalObjections || c.content.mitigationsAccepted
    );
    
    return {
      id: `decision-${Date.now()}`,
      proposal: JSON.stringify(analysis),
      analysis: new Map(consultations.map(c => [c.fromAgent, c.content])),
      ethicsValidation: ethicallySound,
      consensus: ethicallySound,
      implementation: ethicallySound ? 'Proceed with safeguards' : 'Requires ethical refinement',
      rationale: 'Ethical analysis completed with all safeguards identified'
    };
  }
  
  private extractEthicalInsight(experience: any): string {
    return 'New ethical consideration discovered';
  }
  
  private assessEthicalImpact(experience: any): 'high' | 'medium' | 'low' {
    return 'high';
  }
  
  private updateEthicalFramework(learning: Learning): void {
    if (learning.impact === 'high') {
      const framework = this.memory.longTerm.get('ethicalFramework');
      // Update framework based on high-impact learnings
    }
  }
}