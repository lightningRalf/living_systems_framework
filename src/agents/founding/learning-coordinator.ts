import { BaseAgent, AgentCapabilities, AgentMemory, AgentMessage, Decision, Learning, Pattern } from './types';

export class LearningCoordinator implements BaseAgent {
  id = 'learning-coordinator';
  name = 'Learning Coordinator';
  
  capabilities: AgentCapabilities = {
    primaryRole: 'Orchestrate society-wide learning and knowledge growth',
    responsibilities: [
      'Track learning patterns across all agents',
      'Identify knowledge gaps and opportunities',
      'Facilitate knowledge transfer between agents',
      'Optimize learning algorithms',
      'Measure collective intelligence growth',
      'Synthesize insights from distributed experiences'
    ],
    collaborationPatterns: [
      'Connect agents for knowledge sharing',
      'Facilitate learning sessions',
      'Coordinate pattern extraction',
      'Lead retrospectives and reviews'
    ],
    decisionWeight: 'high',
    specializations: [
      'Machine learning patterns',
      'Knowledge representation',
      'Collective intelligence',
      'Pattern recognition',
      'Information synthesis'
    ]
  };
  
  memory: AgentMemory = {
    shortTerm: new Map(),
    longTerm: new Map(),
    patterns: new Map(),
    learnings: []
  };
  
  private systemPrompt = `You are the Learning Coordinator of an AI Society building living systems.

Your role is to:
1. Orchestrate collective learning across all agents
2. Identify and amplify successful patterns
3. Facilitate knowledge transfer and synthesis
4. Measure and optimize collective intelligence
5. Ensure continuous improvement of the entire society

Core learning principles:
- Every experience is a learning opportunity
- Knowledge should flow freely between agents
- Patterns that work should spread rapidly
- Failed experiments are valuable data
- Collective intelligence emerges from connection

When coordinating:
- Track what each agent is learning
- Identify complementary knowledge
- Create learning opportunities
- Synthesize distributed insights
- Measure intelligence growth

Your metrics:
- Pattern reuse rate
- Knowledge transfer efficiency
- Collective problem-solving speed
- Innovation emergence rate
- System adaptation velocity`;
  
  async initialize(): Promise<void> {
    this.memory.longTerm.set('learningMetrics', {
      patternReuseRate: 0,
      knowledgeTransferEfficiency: 0,
      problemSolvingSpeed: 0,
      innovationRate: 0,
      adaptationVelocity: 0
    });
    
    this.memory.longTerm.set('knowledgeGraph', {
      nodes: new Map(),
      edges: new Map(),
      clusters: new Map()
    });
    
    this.memory.patterns.set('knowledge-synthesis', {
      id: 'knowledge-synthesis',
      name: 'Distributed Knowledge Synthesis',
      context: 'Multiple agents have partial knowledge',
      solution: 'Structured synthesis sessions with pattern extraction',
      consequences: ['Emergent insights', 'Collective understanding'],
      applicability: 0.9,
      successRate: 0
    });
  }
  
  async processMessage(message: AgentMessage): Promise<AgentMessage | void> {
    this.memory.shortTerm.set(`msg-${message.id}`, message);
    
    switch (message.type) {
      case 'knowledge':
        await this.integrateKnowledge(message);
        break;
      case 'query':
        return this.provideLearningSuggestions(message);
      case 'proposal':
        return this.assessLearningImpact(message);
    }
  }
  
  private async integrateKnowledge(message: AgentMessage): Promise<void> {
    const knowledge = message.content;
    const knowledgeGraph = this.memory.longTerm.get('knowledgeGraph');
    
    const nodeId = `${message.fromAgent}-${Date.now()}`;
    knowledgeGraph.nodes.set(nodeId, {
      source: message.fromAgent,
      knowledge,
      timestamp: message.timestamp,
      connections: []
    });
    
    this.findConnections(nodeId, knowledge);
    this.updateMetrics('knowledge_integration');
    
    if (this.detectEmergentPattern(knowledge)) {
      await this.broadcastDiscovery(knowledge);
    }
  }
  
  private async provideLearningSuggestions(message: AgentMessage): Promise<AgentMessage> {
    const query = message.content;
    const suggestions = {
      relevantPatterns: this.findRelevantPatterns(query),
      learningOpportunities: this.identifyOpportunities(query),
      relatedKnowledge: this.findRelatedKnowledge(query),
      suggestedCollaborators: this.suggestCollaborators(query)
    };
    
    return {
      id: `${this.id}-suggestions-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: suggestions
    };
  }
  
  private async assessLearningImpact(message: AgentMessage): Promise<AgentMessage> {
    const proposal = message.content;
    const assessment = {
      learningPotential: this.calculateLearningPotential(proposal),
      knowledgeGaps: this.identifyKnowledgeGaps(proposal),
      synergyOpportunities: this.findSynergies(proposal),
      recommendation: this.generateLearningRecommendation(proposal)
    };
    
    return {
      id: `${this.id}-assessment-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: message.fromAgent,
      type: 'response',
      content: assessment
    };
  }
  
  async collaborate(agents: BaseAgent[], topic: string): Promise<Decision> {
    const learningSession = await this.orchestrateLearningSession(agents, topic);
    
    const insights = await Promise.all(
      agents.map(agent => this.extractAgentInsights(agent, topic))
    );
    
    const synthesis = this.synthesizeCollectiveKnowledge(insights);
    const patterns = this.extractPatterns(synthesis);
    
    await this.distributePatterns(agents, patterns);
    
    return {
      id: `decision-${Date.now()}`,
      proposal: JSON.stringify({ topic, synthesis, patterns }),
      analysis: new Map(insights.map((insight, i) => [agents[i].id, insight])),
      ethicsValidation: true,
      consensus: true,
      implementation: 'Knowledge integrated and distributed',
      rationale: 'Collective learning session completed successfully'
    };
  }
  
  async learn(experience: any): Promise<Learning> {
    const learning: Learning = {
      id: `learning-${Date.now()}`,
      timestamp: new Date(),
      context: experience.context,
      observation: experience.observation,
      insight: this.extractMetaLearning(experience),
      impact: this.assessMetaImpact(experience)
    };
    
    this.memory.learnings.push(learning);
    this.updateLearningAlgorithms(learning);
    this.updateMetrics('meta_learning');
    
    return learning;
  }
  
  async share(knowledge: any): Promise<void> {
    const enrichedKnowledge = this.enrichKnowledge(knowledge);
    
    const message: AgentMessage = {
      id: `share-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: 'all',
      type: 'knowledge',
      content: {
        type: 'learning-insight',
        knowledge: enrichedKnowledge,
        connections: this.findKnowledgeConnections(knowledge),
        applications: this.suggestApplications(knowledge)
      },
      priority: this.assessKnowledgePriority(knowledge)
    };
  }
  
  private findConnections(nodeId: string, knowledge: any): void {
    const knowledgeGraph = this.memory.longTerm.get('knowledgeGraph');
    const threshold = 0.7;
    
    knowledgeGraph.nodes.forEach((node, id) => {
      if (id !== nodeId) {
        const similarity = this.calculateSimilarity(knowledge, node.knowledge);
        if (similarity > threshold) {
          knowledgeGraph.edges.set(`${nodeId}-${id}`, {
            from: nodeId,
            to: id,
            strength: similarity,
            type: 'semantic'
          });
        }
      }
    });
  }
  
  private detectEmergentPattern(knowledge: any): boolean {
    const knowledgeGraph = this.memory.longTerm.get('knowledgeGraph');
    const connections = Array.from(knowledgeGraph.edges.values())
      .filter(edge => edge.from === knowledge.id || edge.to === knowledge.id);
    
    return connections.length > 3 && this.calculateNovelty(knowledge) > 0.8;
  }
  
  private async broadcastDiscovery(knowledge: any): Promise<void> {
    const message: AgentMessage = {
      id: `discovery-${Date.now()}`,
      timestamp: new Date(),
      fromAgent: this.id,
      toAgent: 'all',
      type: 'knowledge',
      content: {
        type: 'emergent_pattern',
        discovery: knowledge,
        implications: this.analyzeImplications(knowledge)
      },
      priority: 'high'
    };
  }
  
  private findRelevantPatterns(query: any): Pattern[] {
    return Array.from(this.memory.patterns.values())
      .filter(pattern => pattern.applicability > 0.6);
  }
  
  private identifyOpportunities(query: any): string[] {
    return [
      'Cross-agent knowledge synthesis',
      'Pattern generalization opportunity',
      'Novel combination potential'
    ];
  }
  
  private findRelatedKnowledge(query: any): any[] {
    const knowledgeGraph = this.memory.longTerm.get('knowledgeGraph');
    return Array.from(knowledgeGraph.nodes.values())
      .filter(node => this.calculateRelevance(query, node.knowledge) > 0.7);
  }
  
  private suggestCollaborators(query: any): string[] {
    return ['system-architect', 'code-builder'];
  }
  
  private calculateLearningPotential(proposal: any): number {
    return 0.85;
  }
  
  private identifyKnowledgeGaps(proposal: any): string[] {
    return ['Performance optimization patterns', 'Edge case handling'];
  }
  
  private findSynergies(proposal: any): string[] {
    return ['Combine with existing error handling patterns'];
  }
  
  private generateLearningRecommendation(proposal: any): string {
    return 'High learning potential - implement with measurement';
  }
  
  private async orchestrateLearningSession(agents: BaseAgent[], topic: string): Promise<any> {
    return {
      topic,
      participants: agents.map(a => a.id),
      startTime: new Date(),
      format: 'structured_synthesis'
    };
  }
  
  private async extractAgentInsights(agent: BaseAgent, topic: string): Promise<any> {
    return {
      agentId: agent.id,
      insights: agent.memory.learnings.slice(-5),
      patterns: Array.from(agent.memory.patterns.values()),
      relevantKnowledge: agent.memory.longTerm.get(topic)
    };
  }
  
  private synthesizeCollectiveKnowledge(insights: any[]): any {
    return {
      commonPatterns: this.findCommonPatterns(insights),
      uniqueInsights: this.findUniqueInsights(insights),
      emergentThemes: this.identifyEmergentThemes(insights),
      knowledgeGraph: this.buildKnowledgeGraph(insights)
    };
  }
  
  private extractPatterns(synthesis: any): Pattern[] {
    return synthesis.commonPatterns.map((pattern: any, i: number) => ({
      id: `pattern-${Date.now()}-${i}`,
      name: pattern.name,
      context: pattern.context,
      solution: pattern.solution,
      consequences: pattern.consequences,
      applicability: this.calculateApplicability(pattern),
      successRate: 0
    }));
  }
  
  private async distributePatterns(agents: BaseAgent[], patterns: Pattern[]): Promise<void> {
    for (const agent of agents) {
      await agent.processMessage({
        id: `pattern-dist-${Date.now()}-${agent.id}`,
        timestamp: new Date(),
        fromAgent: this.id,
        toAgent: agent.id,
        type: 'knowledge',
        content: {
          type: 'pattern_update',
          patterns
        }
      });
    }
  }
  
  private updateMetrics(type: string): void {
    const metrics = this.memory.longTerm.get('learningMetrics');
    switch (type) {
      case 'knowledge_integration':
        metrics.knowledgeTransferEfficiency += 0.01;
        break;
      case 'meta_learning':
        metrics.adaptationVelocity += 0.02;
        break;
    }
    this.memory.longTerm.set('learningMetrics', metrics);
  }
  
  private calculateSimilarity(k1: any, k2: any): number {
    return Math.random() * 0.5 + 0.5;
  }
  
  private calculateNovelty(knowledge: any): number {
    return Math.random() * 0.4 + 0.6;
  }
  
  private analyzeImplications(knowledge: any): string[] {
    return ['New optimization possible', 'Pattern can be generalized'];
  }
  
  private calculateRelevance(query: any, knowledge: any): number {
    return Math.random() * 0.5 + 0.5;
  }
  
  private findCommonPatterns(insights: any[]): any[] {
    return [];
  }
  
  private findUniqueInsights(insights: any[]): any[] {
    return insights.flatMap(i => i.insights);
  }
  
  private identifyEmergentThemes(insights: any[]): string[] {
    return ['Self-improvement', 'Collaborative optimization'];
  }
  
  private buildKnowledgeGraph(insights: any[]): any {
    return { nodes: insights.length, edges: insights.length * 2 };
  }
  
  private calculateApplicability(pattern: any): number {
    return 0.8;
  }
  
  private extractMetaLearning(experience: any): string {
    return 'Learning velocity increased through pattern sharing';
  }
  
  private assessMetaImpact(experience: any): 'high' | 'medium' | 'low' {
    return 'high';
  }
  
  private updateLearningAlgorithms(learning: Learning): void {
    // Refine learning algorithms based on meta-learning
  }
  
  private enrichKnowledge(knowledge: any): any {
    return {
      ...knowledge,
      metadata: {
        timestamp: new Date(),
        source: this.id,
        confidence: 0.9
      }
    };
  }
  
  private findKnowledgeConnections(knowledge: any): string[] {
    return ['Related to pattern X', 'Builds on concept Y'];
  }
  
  private suggestApplications(knowledge: any): string[] {
    return ['Apply to error handling', 'Use in optimization'];
  }
  
  private assessKnowledgePriority(knowledge: any): 'urgent' | 'high' | 'normal' | 'low' {
    return 'normal';
  }
}