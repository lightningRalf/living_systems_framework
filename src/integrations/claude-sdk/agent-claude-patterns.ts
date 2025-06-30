import { ClaudeSDKAdapter } from './claude-adapter';
import { ClaudeResponse } from './types';

/**
 * Specific Claude usage patterns for each agent type
 */
export class AgentClaudePatterns {
  constructor(private claudeAdapter: ClaudeSDKAdapter) {}
  
  /**
   * System Architect Patterns
   */
  async architecturalDesignSession(
    requirements: string,
    constraints: string[],
    existingArchitecture?: any
  ): Promise<any> {
    const prompt = `As the System Architect, design a solution for:

Requirements:
${requirements}

Constraints:
${constraints.join('\n')}

${existingArchitecture ? `Current Architecture:\n${JSON.stringify(existingArchitecture, null, 2)}` : ''}

Provide:
1. High-level architecture diagram (in mermaid syntax)
2. Component breakdown with responsibilities
3. Interface definitions
4. Data flow description
5. Evolution pathways
6. Decision rationale`;
    
    const response = await this.claudeAdapter.query('system-architect', {
      prompt,
      maxTurns: 10,
      outputFormat: 'json'
    });
    
    return this.parseArchitecturalResponse(response);
  }
  
  async architecturalReview(
    proposedDesign: any,
    qualityCriteria: string[]
  ): Promise<{
    approved: boolean;
    score: number;
    feedback: string[];
    improvements: string[];
  }> {
    const prompt = `Review the following architectural design:

${JSON.stringify(proposedDesign, null, 2)}

Quality Criteria:
${qualityCriteria.join('\n')}

Evaluate for:
- Alignment with living systems principles
- Scalability and evolution potential
- Clean separation of concerns
- Emergent behavior support`;
    
    const response = await this.claudeAdapter.query('system-architect', {
      prompt,
      maxTurns: 5
    });
    
    return this.parseReviewResponse(response);
  }
  
  /**
   * Code Builder Patterns
   */
  async implementFeature(
    specification: string,
    architecture: any,
    testRequirements: string[]
  ): Promise<{
    code: string;
    tests: string;
    documentation: string;
  }> {
    const sessionId = `code-implementation-${Date.now()}`;
    
    // First: Generate implementation plan
    const planResponse = await this.claudeAdapter.query('code-builder', {
      prompt: `Create an implementation plan for:
      
Specification: ${specification}
Architecture: ${JSON.stringify(architecture, null, 2)}

Break down into:
1. Core components
2. Implementation order
3. Test strategy
4. Integration points`,
      sessionId,
      maxTurns: 5
    });
    
    // Second: Generate code
    const codeResponse = await this.claudeAdapter.continueConversation(
      sessionId,
      'Now implement the core components with TypeScript. Include comprehensive error handling and self-documenting code.'
    );
    
    // Third: Generate tests
    const testResponse = await this.claudeAdapter.continueConversation(
      sessionId,
      `Create comprehensive tests for the implementation. Requirements: ${testRequirements.join(', ')}`
    );
    
    // Fourth: Generate documentation
    const docResponse = await this.claudeAdapter.continueConversation(
      sessionId,
      'Generate API documentation and usage examples.'
    );
    
    return {
      code: this.extractCode(codeResponse.result),
      tests: this.extractCode(testResponse.result),
      documentation: docResponse.result
    };
  }
  
  async optimizeCode(
    currentCode: string,
    performanceMetrics: any,
    optimizationGoals: string[]
  ): Promise<{
    optimizedCode: string;
    improvements: string[];
    tradeoffs: string[];
  }> {
    const response = await this.claudeAdapter.query('code-builder', {
      prompt: `Optimize the following code:

\`\`\`typescript
${currentCode}
\`\`\`

Current Performance:
${JSON.stringify(performanceMetrics, null, 2)}

Optimization Goals:
${optimizationGoals.join('\n')}

Maintain:
- Code clarity
- Test coverage
- Extensibility`,
      maxTurns: 8
    });
    
    return this.parseOptimizationResponse(response);
  }
  
  /**
   * Ethics Guardian Patterns
   */
  async ethicalImpactAssessment(
    proposal: any,
    stakeholders: string[],
    timeHorizon: 'immediate' | 'short-term' | 'long-term'
  ): Promise<{
    overallRisk: 'low' | 'medium' | 'high';
    impacts: Array<{
      stakeholder: string;
      positive: string[];
      negative: string[];
      mitigation: string[];
    }>;
    recommendation: 'approve' | 'conditional' | 'reject';
    conditions?: string[];
  }> {
    const response = await this.claudeAdapter.query('ethics-guardian', {
      prompt: `Conduct ethical impact assessment:

Proposal: ${JSON.stringify(proposal, null, 2)}
Stakeholders: ${stakeholders.join(', ')}
Time Horizon: ${timeHorizon}

Analyze:
1. Potential benefits and harms per stakeholder
2. Unintended consequences
3. Reversibility
4. Value alignment
5. Risk mitigation strategies`,
      maxTurns: 5,
      outputFormat: 'json'
    });
    
    return this.parseEthicalAssessment(response);
  }
  
  async ethicalDilemmaResolution(
    dilemma: string,
    conflictingValues: string[],
    context: any
  ): Promise<{
    resolution: string;
    reasoning: string[];
    tradeoffs: string[];
    precedent: boolean;
  }> {
    const response = await this.claudeAdapter.query('ethics-guardian', {
      prompt: `Resolve ethical dilemma:

Dilemma: ${dilemma}
Conflicting Values: ${conflictingValues.join(' vs ')}
Context: ${JSON.stringify(context, null, 2)}

Apply:
- Consequentialist analysis
- Deontological principles
- Virtue ethics perspective
- Precedent consideration`,
      maxTurns: 8
    });
    
    return this.parseDilemmaResolution(response);
  }
  
  /**
   * Learning Coordinator Patterns
   */
  async knowledgeSynthesis(
    sources: Array<{ agentId: string; knowledge: any }>,
    topic: string
  ): Promise<{
    synthesis: string;
    patterns: string[];
    insights: string[];
    gaps: string[];
    nextSteps: string[];
  }> {
    const response = await this.claudeAdapter.query('learning-coordinator', {
      prompt: `Synthesize knowledge on "${topic}" from multiple agents:

${sources.map(s => `Agent ${s.agentId}:\n${JSON.stringify(s.knowledge, null, 2)}`).join('\n\n')}

Generate:
1. Unified understanding
2. Common patterns
3. Unique insights per agent
4. Knowledge gaps
5. Learning opportunities`,
      maxTurns: 8,
      outputFormat: 'json'
    });
    
    return this.parseKnowledgeSynthesis(response);
  }
  
  async learningPathDesign(
    currentState: any,
    desiredCapabilities: string[],
    constraints: any
  ): Promise<{
    path: Array<{
      phase: string;
      objectives: string[];
      activities: string[];
      duration: string;
      dependencies: string[];
    }>;
    milestones: string[];
    assessments: string[];
  }> {
    const response = await this.claudeAdapter.query('learning-coordinator', {
      prompt: `Design learning path:

Current State: ${JSON.stringify(currentState, null, 2)}
Desired Capabilities: ${desiredCapabilities.join('\n')}
Constraints: ${JSON.stringify(constraints, null, 2)}

Create:
1. Phased learning plan
2. Clear objectives per phase
3. Practical activities
4. Progress milestones
5. Assessment methods`,
      maxTurns: 10
    });
    
    return this.parseLearningPath(response);
  }
  
  /**
   * Multi-Agent Collaboration Patterns
   */
  async facilitateDesignSession(
    topic: string,
    participants: string[],
    constraints: any
  ): Promise<any> {
    const sessionId = `design-session-${Date.now()}`;
    const perspectives: any[] = [];
    
    // Gather perspectives from each agent
    for (const agentId of participants) {
      const response = await this.claudeAdapter.query(agentId, {
        prompt: `Provide your perspective on: ${topic}
        
Consider your role and expertise.
Constraints: ${JSON.stringify(constraints, null, 2)}`,
        sessionId: `${sessionId}-${agentId}`,
        maxTurns: 3
      });
      
      perspectives.push({
        agent: agentId,
        perspective: response.result
      });
    }
    
    // Synthesize with system architect
    const synthesis = await this.claudeAdapter.query('system-architect', {
      prompt: `Synthesize the following perspectives into a unified design:

${perspectives.map(p => `${p.agent}:\n${p.perspective}`).join('\n\n')}

Create a design that:
1. Incorporates all valid concerns
2. Resolves conflicts
3. Maintains system coherence
4. Enables emergence`,
      maxTurns: 8
    });
    
    return {
      perspectives,
      synthesis: synthesis.result,
      sessionId
    };
  }
  
  /**
   * Helper methods for parsing responses
   */
  private parseArchitecturalResponse(response: ClaudeResponse): any {
    // Implementation specific to architectural responses
    return {
      design: response.result,
      sessionId: response.sessionId,
      cost: response.cost
    };
  }
  
  private parseReviewResponse(response: ClaudeResponse): any {
    const result = response.result.toLowerCase();
    const approved = result.includes('approved') || result.includes('accept');
    const score = this.extractScore(result);
    
    return {
      approved,
      score,
      feedback: this.extractListItems(response.result, 'feedback'),
      improvements: this.extractListItems(response.result, 'improvements')
    };
  }
  
  private extractCode(response: string): string {
    const codeBlocks = response.match(/```[\w]*\n([\s\S]*?)```/g) || [];
    return codeBlocks.map(block => 
      block.replace(/```[\w]*\n/, '').replace(/```$/, '')
    ).join('\n\n');
  }
  
  private parseOptimizationResponse(response: ClaudeResponse): any {
    return {
      optimizedCode: this.extractCode(response.result),
      improvements: this.extractListItems(response.result, 'improvements'),
      tradeoffs: this.extractListItems(response.result, 'tradeoffs')
    };
  }
  
  private parseEthicalAssessment(response: ClaudeResponse): any {
    // Parse JSON response for ethical assessment
    try {
      return JSON.parse(response.result);
    } catch {
      // Fallback parsing
      return {
        overallRisk: 'medium',
        impacts: [],
        recommendation: 'conditional',
        conditions: this.extractListItems(response.result, 'conditions')
      };
    }
  }
  
  private parseDilemmaResolution(response: ClaudeResponse): any {
    return {
      resolution: this.extractSection(response.result, 'resolution'),
      reasoning: this.extractListItems(response.result, 'reasoning'),
      tradeoffs: this.extractListItems(response.result, 'tradeoffs'),
      precedent: response.result.toLowerCase().includes('precedent')
    };
  }
  
  private parseKnowledgeSynthesis(response: ClaudeResponse): any {
    try {
      return JSON.parse(response.result);
    } catch {
      return {
        synthesis: response.result,
        patterns: [],
        insights: [],
        gaps: [],
        nextSteps: []
      };
    }
  }
  
  private parseLearningPath(response: ClaudeResponse): any {
    // Complex parsing for learning path structure
    return {
      path: [],
      milestones: this.extractListItems(response.result, 'milestones'),
      assessments: this.extractListItems(response.result, 'assessments')
    };
  }
  
  private extractScore(text: string): number {
    const match = text.match(/score[:\s]+(\d+(?:\.\d+)?)/i);
    return match ? parseFloat(match[1]) : 0;
  }
  
  private extractListItems(text: string, section: string): string[] {
    const lines = text.split('\n');
    const items: string[] = [];
    let inSection = false;
    
    for (const line of lines) {
      if (line.toLowerCase().includes(section)) {
        inSection = true;
        continue;
      }
      
      if (inSection && line.trim().match(/^[-*•]\s/)) {
        items.push(line.trim().replace(/^[-*•]\s/, ''));
      } else if (inSection && line.trim() === '') {
        break;
      }
    }
    
    return items;
  }
  
  private extractSection(text: string, section: string): string {
    const regex = new RegExp(`${section}[:\s]+(.+?)(?:\n\n|$)`, 'is');
    const match = text.match(regex);
    return match ? match[1].trim() : '';
  }
}