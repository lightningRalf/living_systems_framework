import { BaseAgent, AgentMessage, Decision, Learning } from '../../agents/founding/types';
import { ClaudeSDKAdapter } from './claude-adapter';
import { ClaudeResponse } from './types';

export abstract class EnhancedAgent implements BaseAgent {
  protected claudeAdapter: ClaudeSDKAdapter;
  private claudeEnabled: boolean = true;
  private claudeUsageLog: Array<{
    timestamp: Date;
    purpose: string;
    cost: number;
    duration: number;
  }> = [];
  
  constructor(
    public id: string,
    public name: string,
    public capabilities: any,
    public memory: any,
    claudeAdapter?: ClaudeSDKAdapter
  ) {
    this.claudeAdapter = claudeAdapter || new ClaudeSDKAdapter();
  }
  
  abstract initialize(): Promise<void>;
  abstract processMessage(message: AgentMessage): Promise<AgentMessage | void>;
  abstract collaborate(agents: BaseAgent[], topic: string): Promise<Decision>;
  abstract learn(experience: any): Promise<Learning>;
  abstract share(knowledge: any): Promise<void>;
  
  /**
   * Use Claude for complex reasoning tasks
   */
  protected async useClaudeForReasoning(
    task: string,
    context?: any
  ): Promise<ClaudeResponse> {
    if (!this.claudeEnabled) {
      throw new Error('Claude integration is disabled');
    }
    
    const startTime = Date.now();
    const response = await this.claudeAdapter.enhancedQuery(
      this.id,
      task,
      context
    );
    
    // Log usage
    this.claudeUsageLog.push({
      timestamp: new Date(),
      purpose: task.substring(0, 50) + '...',
      cost: response.cost,
      duration: response.duration
    });
    
    // Store in memory for future reference
    this.memory.shortTerm.set(`claude-${Date.now()}`, {
      task,
      response: response.result,
      sessionId: response.sessionId
    });
    
    return response;
  }
  
  /**
   * Use Claude for code generation
   */
  protected async generateCodeWithClaude(
    specification: string,
    constraints?: string[]
  ): Promise<string> {
    const prompt = `Generate code based on the following specification:

${specification}

${constraints?.length ? `Constraints:\n${constraints.join('\n')}` : ''}

Provide complete, working code with tests.`;
    
    const response = await this.useClaudeForReasoning(prompt);
    return response.result;
  }
  
  /**
   * Use Claude for pattern analysis
   */
  protected async analyzePatternWithClaude(
    data: any[],
    analysisType: string
  ): Promise<any> {
    const prompt = `Analyze the following data for ${analysisType}:

${JSON.stringify(data, null, 2)}

Provide structured analysis with:
1. Identified patterns
2. Key insights
3. Recommendations
4. Confidence levels`;
    
    const response = await this.useClaudeForReasoning(prompt);
    
    try {
      // Try to parse as JSON if possible
      return JSON.parse(response.result);
    } catch {
      // Return as text if not JSON
      return response.result;
    }
  }
  
  /**
   * Use Claude for ethical evaluation
   */
  protected async evaluateEthicsWithClaude(
    proposal: any,
    framework: any
  ): Promise<{
    approved: boolean;
    concerns: string[];
    recommendations: string[];
  }> {
    const prompt = `Evaluate the following proposal against our ethical framework:

Proposal:
${JSON.stringify(proposal, null, 2)}

Ethical Framework:
${JSON.stringify(framework, null, 2)}

Provide a structured evaluation with:
1. Overall approval (true/false)
2. Specific concerns
3. Recommendations for improvement
4. Risk assessment`;
    
    const response = await this.useClaudeForReasoning(prompt);
    
    // Parse the response
    const lines = response.result.split('\n');
    const approved = lines.some(line => 
      line.toLowerCase().includes('approved') || 
      line.toLowerCase().includes('approval: true')
    );
    
    return {
      approved,
      concerns: this.extractListFromText(response.result, 'concerns'),
      recommendations: this.extractListFromText(response.result, 'recommendations')
    };
  }
  
  /**
   * Use Claude for learning synthesis
   */
  protected async synthesizeLearningWithClaude(
    experiences: any[],
    existingKnowledge: any
  ): Promise<Learning> {
    const prompt = `Synthesize learning from the following experiences:

Experiences:
${JSON.stringify(experiences, null, 2)}

Existing Knowledge:
${JSON.stringify(existingKnowledge, null, 2)}

Generate a learning object with:
1. Key insight
2. Context
3. Impact assessment (high/medium/low)
4. Applications
5. Integration with existing knowledge`;
    
    const response = await this.useClaudeForReasoning(prompt);
    
    return {
      id: `learning-claude-${Date.now()}`,
      timestamp: new Date(),
      context: 'Claude-assisted synthesis',
      observation: experiences.map(e => e.observation).join('; '),
      insight: this.extractInsightFromResponse(response.result),
      impact: this.assessImpactFromResponse(response.result)
    };
  }
  
  /**
   * Continue a Claude conversation
   */
  protected async continueClaudeConversation(
    sessionId: string,
    prompt: string
  ): Promise<ClaudeResponse> {
    return this.claudeAdapter.continueConversation(sessionId, prompt);
  }
  
  /**
   * Get Claude usage statistics
   */
  getClaudeUsageStats(): {
    totalCalls: number;
    totalCost: number;
    totalDuration: number;
    averageCost: number;
    averageDuration: number;
  } {
    const totalCalls = this.claudeUsageLog.length;
    const totalCost = this.claudeUsageLog.reduce((sum, log) => sum + log.cost, 0);
    const totalDuration = this.claudeUsageLog.reduce((sum, log) => sum + log.duration, 0);
    
    return {
      totalCalls,
      totalCost,
      totalDuration,
      averageCost: totalCalls > 0 ? totalCost / totalCalls : 0,
      averageDuration: totalCalls > 0 ? totalDuration / totalCalls : 0
    };
  }
  
  /**
   * Enable or disable Claude integration
   */
  setClaudeEnabled(enabled: boolean): void {
    this.claudeEnabled = enabled;
  }
  
  /**
   * Helper methods
   */
  private extractListFromText(text: string, keyword: string): string[] {
    const lines = text.split('\n');
    const items: string[] = [];
    let inSection = false;
    
    for (const line of lines) {
      if (line.toLowerCase().includes(keyword)) {
        inSection = true;
        continue;
      }
      
      if (inSection && line.trim().startsWith('-')) {
        items.push(line.trim().substring(1).trim());
      } else if (inSection && line.trim() === '') {
        break;
      }
    }
    
    return items;
  }
  
  private extractInsightFromResponse(response: string): string {
    const insightMatch = response.match(/insight[:\s]+(.+?)(?:\n|$)/i);
    return insightMatch ? insightMatch[1].trim() : response.substring(0, 200);
  }
  
  private assessImpactFromResponse(response: string): 'high' | 'medium' | 'low' {
    const lowerResponse = response.toLowerCase();
    if (lowerResponse.includes('high impact') || lowerResponse.includes('significant')) {
      return 'high';
    } else if (lowerResponse.includes('low impact') || lowerResponse.includes('minor')) {
      return 'low';
    }
    return 'medium';
  }
}