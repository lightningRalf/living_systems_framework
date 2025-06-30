import { ClaudeSDKAdapter } from './claude-adapter';
import { BaseAgent } from '../../agents/founding/types';
import { AgentClaudePatterns } from './agent-claude-patterns';

export interface OrchestrationTask {
  id: string;
  type: 'design' | 'implementation' | 'review' | 'learning' | 'ethical-check';
  description: string;
  requiredAgents: string[];
  context: any;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  dependencies?: string[];
}

export interface OrchestrationResult {
  taskId: string;
  success: boolean;
  results: any;
  agentContributions: Map<string, any>;
  totalCost: number;
  duration: number;
  learnings: any[];
}

export class ClaudeSessionOrchestrator {
  private claudeAdapter: ClaudeSDKAdapter;
  private patterns: AgentClaudePatterns;
  private activeTasks: Map<string, OrchestrationTask> = new Map();
  private taskResults: Map<string, OrchestrationResult> = new Map();
  
  constructor() {
    this.claudeAdapter = new ClaudeSDKAdapter();
    this.patterns = new AgentClaudePatterns(this.claudeAdapter);
  }
  
  /**
   * Orchestrate a complex task requiring multiple agents
   */
  async orchestrateTask(task: OrchestrationTask): Promise<OrchestrationResult> {
    const startTime = Date.now();
    this.activeTasks.set(task.id, task);
    
    const agentContributions = new Map<string, any>();
    const learnings: any[] = [];
    
    try {
      let results: any;
      
      switch (task.type) {
        case 'design':
          results = await this.orchestrateDesignTask(task, agentContributions);
          break;
          
        case 'implementation':
          results = await this.orchestrateImplementationTask(task, agentContributions);
          break;
          
        case 'review':
          results = await this.orchestrateReviewTask(task, agentContributions);
          break;
          
        case 'learning':
          results = await this.orchestrateLearningTask(task, agentContributions);
          break;
          
        case 'ethical-check':
          results = await this.orchestrateEthicalCheckTask(task, agentContributions);
          break;
          
        default:
          throw new Error(`Unknown task type: ${task.type}`);
      }
      
      // Extract learnings from the process
      for (const [agentId, contribution] of agentContributions.entries()) {
        if (contribution.insights) {
          learnings.push({
            agentId,
            insights: contribution.insights,
            context: task.description
          });
        }
      }
      
      const result: OrchestrationResult = {
        taskId: task.id,
        success: true,
        results,
        agentContributions,
        totalCost: this.calculateTaskCost(agentContributions),
        duration: Date.now() - startTime,
        learnings
      };
      
      this.taskResults.set(task.id, result);
      this.activeTasks.delete(task.id);
      
      return result;
      
    } catch (error) {
      const result: OrchestrationResult = {
        taskId: task.id,
        success: false,
        results: { error: error instanceof Error ? error.message : 'Unknown error' },
        agentContributions,
        totalCost: this.calculateTaskCost(agentContributions),
        duration: Date.now() - startTime,
        learnings
      };
      
      this.taskResults.set(task.id, result);
      this.activeTasks.delete(task.id);
      
      return result;
    }
  }
  
  /**
   * Design task orchestration
   */
  private async orchestrateDesignTask(
    task: OrchestrationTask,
    contributions: Map<string, any>
  ): Promise<any> {
    // Step 1: System Architect creates initial design
    const architectDesign = await this.patterns.architecturalDesignSession(
      task.description,
      task.context.constraints || [],
      task.context.existingArchitecture
    );
    contributions.set('system-architect', { design: architectDesign });
    
    // Step 2: Ethics Guardian reviews design
    const ethicalReview = await this.patterns.ethicalImpactAssessment(
      architectDesign,
      ['users', 'developers', 'society'],
      'long-term'
    );
    contributions.set('ethics-guardian', { review: ethicalReview });
    
    // Step 3: If not approved, iterate
    if (ethicalReview.recommendation === 'reject') {
      throw new Error('Design rejected on ethical grounds');
    }
    
    // Step 4: Code Builder provides implementation feedback
    const implementationFeedback = await this.claudeAdapter.query('code-builder', {
      prompt: `Review this design for implementation feasibility:
      
${JSON.stringify(architectDesign, null, 2)}

Provide feedback on:
1. Technical feasibility
2. Estimated complexity
3. Potential challenges
4. Suggested improvements`,
      maxTurns: 5
    });
    contributions.set('code-builder', { feedback: implementationFeedback.result });
    
    // Step 5: Learning Coordinator identifies patterns
    const patterns = await this.claudeAdapter.query('learning-coordinator', {
      prompt: `Identify reusable patterns in this design:
      
${JSON.stringify(architectDesign, null, 2)}

Extract:
1. Architectural patterns
2. Design principles
3. Potential for reuse
4. Learning opportunities`,
      maxTurns: 3
    });
    contributions.set('learning-coordinator', { patterns: patterns.result });
    
    return {
      finalDesign: architectDesign,
      ethicalApproval: ethicalReview,
      implementationNotes: implementationFeedback.result,
      patterns: patterns.result
    };
  }
  
  /**
   * Implementation task orchestration
   */
  private async orchestrateImplementationTask(
    task: OrchestrationTask,
    contributions: Map<string, any>
  ): Promise<any> {
    // Step 1: Code Builder implements based on design
    const implementation = await this.patterns.implementFeature(
      task.description,
      task.context.architecture,
      task.context.testRequirements || []
    );
    contributions.set('code-builder', { implementation });
    
    // Step 2: System Architect reviews implementation alignment
    const architecturalAlignment = await this.claudeAdapter.query('system-architect', {
      prompt: `Review implementation for architectural alignment:
      
Implementation:
\`\`\`typescript
${implementation.code}
\`\`\`

Architecture:
${JSON.stringify(task.context.architecture, null, 2)}

Check for:
1. Pattern adherence
2. Interface compliance
3. Separation of concerns
4. Evolution readiness`,
      maxTurns: 5
    });
    contributions.set('system-architect', { 
      alignmentReview: architecturalAlignment.result 
    });
    
    // Step 3: Ethics Guardian checks for ethical considerations in code
    const ethicalCodeReview = await this.claudeAdapter.query('ethics-guardian', {
      prompt: `Review code for ethical considerations:
      
\`\`\`typescript
${implementation.code}
\`\`\`

Check for:
1. Privacy protection
2. Security vulnerabilities
3. Bias potential
4. Transparency`,
      maxTurns: 3
    });
    contributions.set('ethics-guardian', { 
      codeEthicsReview: ethicalCodeReview.result 
    });
    
    return {
      code: implementation.code,
      tests: implementation.tests,
      documentation: implementation.documentation,
      reviews: {
        architectural: architecturalAlignment.result,
        ethical: ethicalCodeReview.result
      }
    };
  }
  
  /**
   * Review task orchestration
   */
  private async orchestrateReviewTask(
    task: OrchestrationTask,
    contributions: Map<string, any>
  ): Promise<any> {
    const reviews: any[] = [];
    
    // Each required agent performs their specialized review
    for (const agentId of task.requiredAgents) {
      const review = await this.claudeAdapter.query(agentId, {
        prompt: `Perform a ${agentId} review of:
        
${JSON.stringify(task.context.artifact, null, 2)}

Focus on your area of expertise and provide:
1. Strengths
2. Concerns
3. Recommendations
4. Approval status`,
        maxTurns: 5,
        outputFormat: 'json'
      });
      
      reviews.push({
        agent: agentId,
        review: review.result
      });
      contributions.set(agentId, { review: review.result });
    }
    
    // Synthesize reviews
    const synthesis = await this.patterns.knowledgeSynthesis(
      reviews.map(r => ({ agentId: r.agent, knowledge: r.review })),
      'review synthesis'
    );
    
    return {
      individualReviews: reviews,
      synthesis,
      consensus: this.determineConsensus(reviews)
    };
  }
  
  /**
   * Learning task orchestration
   */
  private async orchestrateLearningTask(
    task: OrchestrationTask,
    contributions: Map<string, any>
  ): Promise<any> {
    // Learning Coordinator leads the learning synthesis
    const synthesis = await this.patterns.knowledgeSynthesis(
      task.context.knowledgeSources,
      task.description
    );
    contributions.set('learning-coordinator', { synthesis });
    
    // Other agents contribute their perspectives
    for (const agentId of task.requiredAgents.filter(id => id !== 'learning-coordinator')) {
      const perspective = await this.claudeAdapter.query(agentId, {
        prompt: `From your ${agentId} perspective, what can we learn from:
        
${JSON.stringify(synthesis, null, 2)}

Provide:
1. Key takeaways for your domain
2. Actionable insights
3. Integration opportunities`,
        maxTurns: 3
      });
      
      contributions.set(agentId, { 
        learningPerspective: perspective.result 
      });
    }
    
    return {
      synthesis,
      agentPerspectives: Array.from(contributions.entries())
        .filter(([id]) => id !== 'learning-coordinator')
        .map(([id, contrib]) => ({
          agent: id,
          perspective: contrib.learningPerspective
        }))
    };
  }
  
  /**
   * Ethical check task orchestration
   */
  private async orchestrateEthicalCheckTask(
    task: OrchestrationTask,
    contributions: Map<string, any>
  ): Promise<any> {
    // Primary ethical assessment
    const assessment = await this.patterns.ethicalImpactAssessment(
      task.context.proposal,
      task.context.stakeholders || ['users', 'society'],
      task.context.timeHorizon || 'long-term'
    );
    contributions.set('ethics-guardian', { assessment });
    
    // If there are dilemmas, resolve them
    if (task.context.dilemmas) {
      const resolutions = await Promise.all(
        task.context.dilemmas.map((dilemma: any) =>
          this.patterns.ethicalDilemmaResolution(
            dilemma.description,
            dilemma.conflictingValues,
            dilemma.context
          )
        )
      );
      contributions.set('ethics-guardian', { 
        assessment,
        dilemmaResolutions: resolutions
      });
    }
    
    // Get other agents' ethical perspectives if needed
    if (assessment.recommendation === 'conditional') {
      for (const agentId of task.requiredAgents.filter(id => id !== 'ethics-guardian')) {
        const perspective = await this.claudeAdapter.query(agentId, {
          prompt: `Provide your perspective on these ethical conditions:
          
${JSON.stringify(assessment.conditions, null, 2)}

How would you address these in your domain?`,
          maxTurns: 3
        });
        
        contributions.set(agentId, { 
          ethicalPerspective: perspective.result 
        });
      }
    }
    
    return {
      assessment,
      additionalPerspectives: Array.from(contributions.entries())
        .filter(([id]) => id !== 'ethics-guardian')
        .map(([id, contrib]) => ({
          agent: id,
          perspective: contrib.ethicalPerspective
        }))
    };
  }
  
  /**
   * Helper methods
   */
  private calculateTaskCost(contributions: Map<string, any>): number {
    let totalCost = 0;
    
    for (const [agentId] of contributions) {
      totalCost += this.claudeAdapter.getAgentCost(agentId);
    }
    
    return totalCost;
  }
  
  private determineConsensus(reviews: any[]): boolean {
    const approvals = reviews.filter(r => 
      r.review.toLowerCase().includes('approved') ||
      r.review.toLowerCase().includes('accept')
    );
    
    return approvals.length === reviews.length;
  }
  
  /**
   * Get task history and statistics
   */
  getTaskHistory(): OrchestrationResult[] {
    return Array.from(this.taskResults.values());
  }
  
  getActiveTaskCount(): number {
    return this.activeTasks.size;
  }
  
  getTotalOrchestrationCost(): number {
    return this.claudeAdapter.getTotalCost();
  }
  
  /**
   * Clean up old sessions
   */
  cleanup(): void {
    this.claudeAdapter.clearInactiveSessions();
    
    // Clear old task results (older than 24 hours)
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    for (const [taskId, result] of this.taskResults.entries()) {
      if (result.duration < dayAgo) {
        this.taskResults.delete(taskId);
      }
    }
  }
}