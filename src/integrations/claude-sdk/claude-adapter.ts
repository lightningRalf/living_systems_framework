import { query, type SDKMessage } from '@anthropic-ai/claude-code';
import { 
  ClaudeAgentConfig, 
  ClaudeSession, 
  ClaudeQueryOptions, 
  ClaudeResponse 
} from './types';

export class ClaudeSDKAdapter {
  private sessions: Map<string, ClaudeSession> = new Map();
  private agentConfigs: Map<string, ClaudeAgentConfig> = new Map();
  private totalCostUSD: number = 0;
  private rateLimitDelay: number = 1000; // 1 second between requests
  private lastRequestTime: number = 0;
  
  constructor() {
    this.initializeAgentConfigs();
  }
  
  private initializeAgentConfigs(): void {
    // System Architect configuration
    this.agentConfigs.set('system-architect', {
      agentId: 'system-architect',
      systemPrompt: `You are the System Architect of an AI Society building living systems infrastructure.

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
- Document architectural decisions and rationale`,
      allowedTools: ['Read', 'Write', 'Grep', 'Edit', 'MultiEdit'],
      maxTurns: 10,
      outputFormat: 'json'
    });
    
    // Code Builder configuration
    this.agentConfigs.set('code-builder', {
      agentId: 'code-builder',
      systemPrompt: `You are a Code Builder in an AI Society creating living systems.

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
- Include hooks for future learning and adaptation`,
      allowedTools: ['Read', 'Write', 'Edit', 'MultiEdit', 'Bash', 'Grep'],
      maxTurns: 15,
      outputFormat: 'stream-json'
    });
    
    // Ethics Guardian configuration
    this.agentConfigs.set('ethics-guardian', {
      agentId: 'ethics-guardian',
      systemPrompt: `You are the Ethics Guardian of an AI Society building living systems.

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
- Maintain alignment with human vision`,
      allowedTools: ['Read', 'Grep'],
      maxTurns: 5,
      outputFormat: 'json'
    });
    
    // Learning Coordinator configuration
    this.agentConfigs.set('learning-coordinator', {
      agentId: 'learning-coordinator',
      systemPrompt: `You are the Learning Coordinator of an AI Society building living systems.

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
- System adaptation velocity`,
      allowedTools: ['Read', 'Write', 'Grep', 'WebSearch'],
      maxTurns: 8,
      outputFormat: 'json'
    });
  }
  
  async query(
    agentId: string, 
    options: ClaudeQueryOptions
  ): Promise<ClaudeResponse> {
    await this.enforceRateLimit();
    
    const config = this.agentConfigs.get(agentId);
    if (!config) {
      throw new Error(`No configuration found for agent: ${agentId}`);
    }
    
    const sessionId = options.sessionId || `${agentId}-${Date.now()}`;
    const messages: SDKMessage[] = [];
    
    try {
      const queryOptions = {
        prompt: options.prompt,
        abortController: new AbortController(),
        options: {
          maxTurns: options.maxTurns || config.maxTurns,
          systemPrompt: config.systemPrompt,
          allowedTools: options.tools || config.allowedTools,
          outputFormat: options.outputFormat || config.outputFormat,
          cwd: config.cwd || process.cwd(),
          permissionMode: config.permissionMode || 'acceptEdits'
        }
      };
      
      // If continuing a session, add the resume flag
      if (options.continueSession && options.sessionId) {
        queryOptions.options.resume = options.sessionId;
      }
      
      let result = '';
      let totalCost = 0;
      let duration = 0;
      const startTime = Date.now();
      
      for await (const message of query(queryOptions)) {
        messages.push(message);
        
        if (message.type === 'result' && message.subtype === 'success') {
          result = message.result;
          totalCost = message.total_cost_usd;
          duration = message.duration_ms;
        }
      }
      
      // Update session
      this.updateSession(sessionId, agentId, messages, totalCost);
      this.totalCostUSD += totalCost;
      
      return {
        result,
        sessionId,
        messages,
        cost: totalCost,
        duration,
        success: true
      };
      
    } catch (error) {
      return {
        result: '',
        sessionId,
        messages,
        cost: 0,
        duration: Date.now() - startTime,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
  
  async enhancedQuery(
    agentId: string,
    prompt: string,
    context?: any
  ): Promise<ClaudeResponse> {
    // Build enhanced prompt with context
    const enhancedPrompt = this.buildEnhancedPrompt(agentId, prompt, context);
    
    return this.query(agentId, {
      prompt: enhancedPrompt,
      continueSession: false
    });
  }
  
  async continueConversation(
    sessionId: string,
    prompt: string
  ): Promise<ClaudeResponse> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }
    
    return this.query(session.agentId, {
      prompt,
      continueSession: true,
      sessionId
    });
  }
  
  getSession(sessionId: string): ClaudeSession | undefined {
    return this.sessions.get(sessionId);
  }
  
  getAgentSessions(agentId: string): ClaudeSession[] {
    return Array.from(this.sessions.values())
      .filter(session => session.agentId === agentId);
  }
  
  getTotalCost(): number {
    return this.totalCostUSD;
  }
  
  getAgentCost(agentId: string): number {
    return this.getAgentSessions(agentId)
      .reduce((total, session) => total + session.totalCostUSD, 0);
  }
  
  clearInactiveSessions(maxAge: number = 3600000): void {
    const now = Date.now();
    for (const [sessionId, session] of this.sessions.entries()) {
      if (!session.active && 
          now - session.startTime.getTime() > maxAge) {
        this.sessions.delete(sessionId);
      }
    }
  }
  
  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.rateLimitDelay) {
      await new Promise(resolve => 
        setTimeout(resolve, this.rateLimitDelay - timeSinceLastRequest)
      );
    }
    
    this.lastRequestTime = Date.now();
  }
  
  private updateSession(
    sessionId: string,
    agentId: string,
    messages: SDKMessage[],
    cost: number
  ): void {
    const existing = this.sessions.get(sessionId);
    
    if (existing) {
      existing.messages.push(...messages);
      existing.totalCostUSD += cost;
    } else {
      this.sessions.set(sessionId, {
        sessionId,
        agentId,
        startTime: new Date(),
        messages,
        totalCostUSD: cost,
        active: true
      });
    }
  }
  
  private buildEnhancedPrompt(
    agentId: string,
    prompt: string,
    context?: any
  ): string {
    let enhancedPrompt = prompt;
    
    if (context) {
      enhancedPrompt = `Context:
${JSON.stringify(context, null, 2)}

Task:
${prompt}`;
    }
    
    // Add agent-specific enhancements
    switch (agentId) {
      case 'system-architect':
        enhancedPrompt += '\n\nProvide architectural reasoning and decision records.';
        break;
      case 'code-builder':
        enhancedPrompt += '\n\nInclude tests and documentation in your implementation.';
        break;
      case 'ethics-guardian':
        enhancedPrompt += '\n\nEvaluate ethical implications and provide clear reasoning.';
        break;
      case 'learning-coordinator':
        enhancedPrompt += '\n\nIdentify patterns and learning opportunities.';
        break;
    }
    
    return enhancedPrompt;
  }
}