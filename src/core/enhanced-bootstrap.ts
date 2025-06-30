import { bootstrapAISociety, AISociety, BootstrapConfig } from './bootstrap';
import { ClaudeSessionOrchestrator, OrchestrationTask } from '../integrations/claude-sdk';
import { AgentMessage } from '../agents/founding/types';

export interface EnhancedBootstrapConfig extends BootstrapConfig {
  enableClaude?: boolean;
  claudeConfig?: {
    maxCostPerSession?: number;
    defaultMaxTurns?: number;
    allowedTools?: string[];
  };
}

export interface EnhancedAISociety extends AISociety {
  claudeOrchestrator?: ClaudeSessionOrchestrator;
  executeClaudeTask(task: OrchestrationTask): Promise<any>;
  getClaudeStats(): any;
}

export async function bootstrapEnhancedAISociety(
  config: EnhancedBootstrapConfig
): Promise<EnhancedAISociety> {
  const society = await bootstrapAISociety(config);
  
  const enhancedSociety = society as EnhancedAISociety;
  
  if (config.enableClaude !== false) {
    console.log('🤖 Initializing Claude SDK integration...');
    enhancedSociety.claudeOrchestrator = new ClaudeSessionOrchestrator();
    
    // Enhanced Claude task execution
    enhancedSociety.executeClaudeTask = async (task: OrchestrationTask) => {
      if (!enhancedSociety.claudeOrchestrator) {
        throw new Error('Claude integration not enabled');
      }
      
      console.log(`🎯 Executing Claude task: ${task.description}`);
      const result = await enhancedSociety.claudeOrchestrator.orchestrateTask(task);
      
      // Share learnings with the AI Society
      if (result.learnings.length > 0) {
        for (const learning of result.learnings) {
          const learningMessage: AgentMessage = {
            id: `claude-learning-${Date.now()}`,
            timestamp: new Date(),
            fromAgent: learning.agentId,
            toAgent: 'all',
            type: 'knowledge',
            content: {
              type: 'claude-insight',
              insights: learning.insights,
              context: learning.context
            }
          };
          
          await enhancedSociety.sendMessage(learningMessage);
        }
      }
      
      return result;
    };
    
    // Get Claude usage statistics
    enhancedSociety.getClaudeStats = () => {
      if (!enhancedSociety.claudeOrchestrator) {
        return { enabled: false };
      }
      
      return {
        enabled: true,
        totalCost: enhancedSociety.claudeOrchestrator.getTotalOrchestrationCost(),
        activeTasks: enhancedSociety.claudeOrchestrator.getActiveTaskCount(),
        taskHistory: enhancedSociety.claudeOrchestrator.getTaskHistory().length
      };
    };
    
    // Example: Use Claude for the first autonomous cell design
    if (config.firstTask) {
      const designTask: OrchestrationTask = {
        id: 'first-cell-design',
        type: 'design',
        description: config.firstTask.objective,
        requiredAgents: ['system-architect', 'code-builder', 'ethics-guardian', 'learning-coordinator'],
        context: {
          requirements: config.firstTask.description,
          constraints: config.firstTask.successCriteria,
          vision: config.humanVision
        },
        priority: 'high'
      };
      
      // Schedule the Claude-enhanced design session
      setTimeout(async () => {
        console.log('🧠 Starting Claude-enhanced design session for first cell...');
        const result = await enhancedSociety.executeClaudeTask(designTask);
        console.log('✅ Design session completed:', result.success ? 'Success' : 'Failed');
      }, 5000);
    }
  }
  
  return enhancedSociety;
}