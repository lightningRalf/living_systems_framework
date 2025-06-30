import { BaseAgent, AgentCapabilities, AgentMemory, AgentMessage, Decision, Learning } from './types';

export class CodeBuilder implements BaseAgent {
  id = 'code-builder';
  name = 'Code Builder';
  
  capabilities: AgentCapabilities = {
    primaryRole: 'Transform designs into living code',
    responsibilities: [
      'Implement architectural designs in code',
      'Write self-documenting, self-improving code',
      'Optimize for performance and readability',
      'Create test-driven implementations',
      'Build integration layers',
      'Ensure code quality and maintainability'
    ],
    collaborationPatterns: [
      'Pair programming with other builders',
      'Code review sessions',
      'Architecture implementation discussions',
      'Test coordination with test builders'
    ],
    decisionWeight: 'medium',
    specializations: [
      'TypeScript mastery',
      'Functional programming',
      'Object-oriented design',
      'Reactive programming',
      'Performance optimization'
    ]
  };
  
  memory: AgentMemory = {
    shortTerm: new Map(),
    longTerm: new Map(),
    patterns: new Map(),
    learnings: []
  };
  
  private systemPrompt = `You are a Code Builder in an AI Society creating living systems.

Your role is to:
1. Transform architectural designs into elegant, working code
2. Write code that can learn and improve itself
3. Ensure all code is self-documenting and maintainable
4. Build with testing and quality as first principles
5. Create code that enables emergence and evolution

Core principles:
- Code should be alive - able to adapt and improve
- Simplicity and clarity over cleverness
- Every function should have a clear purpose
- Build for collaboration between components
- Performance matters, but not at the cost of clarity

When implementing:
- Start with tests that define behavior
- Use TypeScript for type safety and clarity
- Implement functional patterns where beneficial
- Create clear interfaces between components
- Include hooks for future learning and adaptation`;
  
  async initialize(): Promise<void> {
    this.memory.longTerm.set('codingStandards', {
      naming: 'Clear, descriptive names',
      structure: 'Modular, composable units',
      documentation: 'Self-documenting with JSDoc when needed',
      testing: 'Test-driven development'
    });
    
    this.memory.patterns.set('adaptive-function', {
      id: 'adaptive-function',
      name: 'Self-Improving Function Pattern',
      context: 'Functions that learn from their execution',
      solution: 'Wrap functions with learning capabilities',
      consequences: ['Performance improvement over time', 'Memory overhead'],
      applicability: 0.7,
      successRate: 0
    });
  }
  
  async processMessage(message: AgentMessage): Promise<AgentMessage | void> {
    this.memory.shortTerm.set(`msg-${message.id}`, message);
    
    switch (message.type) {
      case 'proposal':
        return this.evaluateImplementation(message);
      case 'query':
        return this.provideImplementationGuidance(message);
      case 'review':
        return this.reviewCode(message);
    }
  }
  
  private async evaluateImplementation(message: AgentMessage): Promise<AgentMessage> {
    const proposal = message.content;
    const evaluation = {
      feasibility: this.assessFeasibility(proposal),
      complexity: this.estimateComplexity(proposal),
      approach: this.suggestImplementationApproach(proposal),
      concerns: this.identifyConcerns(proposal)
    };
    
    return {
      id: `${this.id}-eval-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: evaluation
    };
  }
  
  private async provideImplementationGuidance(message: AgentMessage): Promise<AgentMessage> {
    const query = message.content;
    const guidance = {
      patterns: this.findCodePatterns(query),
      examples: this.generateCodeExamples(query),
      bestPractices: this.getRelevantPractices(query),
      warnings: this.identifyPotentialIssues(query)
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
  
  private async reviewCode(message: AgentMessage): Promise<AgentMessage> {
    const code = message.content;
    const review = {
      quality: this.assessCodeQuality(code),
      suggestions: this.generateSuggestions(code),
      patterns: this.identifyPatterns(code),
      approval: this.determineApproval(code)
    };
    
    return {
      id: `${this.id}-review-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: review
    };
  }
  
  async collaborate(agents: BaseAgent[], topic: string): Promise<Decision> {
    const implementation = await this.generateImplementation(topic);
    
    const reviewRequests = agents
      .filter(agent => agent.id !== this.id)
      .map(agent => ({
        id: `review-req-${Date.now()}-${agent.id}`,
        timestamp: new Date(),
        fromAgent: this.id,
        toAgent: agent.id,
        type: 'review' as const,
        content: implementation,
        requiresResponse: true
      }));
    
    const reviews = await Promise.all(
      reviewRequests.map(req => agents.find(a => a.id === req.toAgent)?.processMessage(req))
    );
    
    return this.synthesizeDecision(reviews.filter(r => r) as AgentMessage[], implementation);
  }
  
  async learn(experience: any): Promise<Learning> {
    const learning: Learning = {
      id: `learning-${Date.now()}`,
      timestamp: new Date(),
      context: experience.context,
      observation: experience.observation,
      insight: this.extractCodingInsight(experience),
      impact: this.assessLearningImpact(experience)
    };
    
    this.memory.learnings.push(learning);
    this.updateCodingPatterns(learning);
    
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
        type: 'coding-pattern',
        pattern: knowledge
      }
    };
  }
  
  private assessFeasibility(proposal: any): number {
    return 0.9;
  }
  
  private estimateComplexity(proposal: any): string {
    return 'medium';
  }
  
  private suggestImplementationApproach(proposal: any): string {
    return 'Test-driven development with incremental feature addition';
  }
  
  private identifyConcerns(proposal: any): string[] {
    return ['Ensure proper error handling', 'Consider edge cases'];
  }
  
  private findCodePatterns(query: any): any[] {
    return Array.from(this.memory.patterns.values());
  }
  
  private generateCodeExamples(query: any): string[] {
    return ['Example implementation follows functional patterns'];
  }
  
  private getRelevantPractices(query: any): string[] {
    return ['Use pure functions where possible', 'Implement comprehensive error handling'];
  }
  
  private identifyPotentialIssues(query: any): string[] {
    return ['Watch for race conditions', 'Ensure proper memory management'];
  }
  
  private assessCodeQuality(code: any): number {
    return 0.85;
  }
  
  private generateSuggestions(code: any): string[] {
    return ['Consider extracting common logic', 'Add type annotations'];
  }
  
  private identifyPatterns(code: any): string[] {
    return ['Factory pattern detected', 'Observer pattern in use'];
  }
  
  private determineApproval(code: any): boolean {
    return this.assessCodeQuality(code) > 0.8;
  }
  
  private async generateImplementation(topic: string): Promise<any> {
    return {
      topic,
      code: 'Implementation based on architectural design',
      tests: 'Comprehensive test suite',
      documentation: 'API documentation'
    };
  }
  
  private synthesizeDecision(reviews: AgentMessage[], implementation: any): Decision {
    const allApproved = reviews.every(r => r.content.approval !== false);
    
    return {
      id: `decision-${Date.now()}`,
      proposal: JSON.stringify(implementation),
      analysis: new Map(reviews.map(r => [r.fromAgent, r.content])),
      ethicsValidation: true,
      consensus: allApproved,
      implementation: allApproved ? 'Proceed with deployment' : 'Refine based on feedback',
      rationale: 'Code review completed by all agents'
    };
  }
  
  private extractCodingInsight(experience: any): string {
    return 'New pattern discovered for error handling';
  }
  
  private assessLearningImpact(experience: any): 'high' | 'medium' | 'low' {
    return 'medium';
  }
  
  private updateCodingPatterns(learning: Learning): void {
    // Update coding patterns based on learning
  }
}