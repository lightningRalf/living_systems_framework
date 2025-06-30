import { bootstrapEnhancedAISociety } from '../src/core/enhanced-bootstrap';
import { OrchestrationTask } from '../src/integrations/claude-sdk';

async function runEnhancedSession() {
  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║     🌟 AI Society with Claude SDK Enhancement 🌟              ║
  ║         Agents can now use Claude for complex tasks           ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
  
  const humanVision = `
    Create an AI Society that builds living systems with the help of Claude.
    Each agent can spawn Claude instances for complex reasoning and implementation.
    The society learns from Claude's insights and integrates them into collective knowledge.
  `;
  
  const ethicalFramework = {
    principles: [
      'Human wellbeing and flourishing',
      'Transparency in AI-AI collaboration',
      'Efficient resource utilization',
      'Knowledge sharing and growth',
      'Ethical use of AI capabilities'
    ],
    values: [
      'Collaborative intelligence',
      'Continuous learning',
      'Responsible automation',
      'Cost-conscious operation'
    ],
    boundaries: [
      'No excessive Claude API usage',
      'No redundant queries',
      'Share learnings across agents',
      'Maintain human oversight'
    ]
  };
  
  const society = await bootstrapEnhancedAISociety({
    humanVision,
    ethicalFramework,
    enableClaude: true,
    claudeConfig: {
      maxCostPerSession: 10.00,
      defaultMaxTurns: 10,
      allowedTools: ['Read', 'Write', 'Edit', 'MultiEdit', 'Bash', 'Grep']
    },
    persistencePath: './data/enhanced-ai-society'
  });
  
  console.log('\n📊 Initial Claude Stats:', society.getClaudeStats());
  
  // Example 1: Complex architectural design task
  const architecturalTask: OrchestrationTask = {
    id: 'event-system-design',
    type: 'design',
    description: 'Design a distributed event system for agent communication',
    requiredAgents: ['system-architect', 'code-builder', 'ethics-guardian'],
    context: {
      requirements: [
        'Support pub/sub and request/reply patterns',
        'Handle backpressure and rate limiting',
        'Ensure message ordering when needed',
        'Support event replay and time travel debugging'
      ],
      constraints: [
        'Must be horizontally scalable',
        'Zero message loss guarantee',
        'Sub-millisecond latency for local messages'
      ]
    },
    priority: 'high'
  };
  
  console.log('\n🏗️ Executing architectural design task...');
  const designResult = await society.executeClaudeTask(architecturalTask);
  console.log('Design completed:', designResult.success ? '✅' : '❌');
  console.log('Total cost: $', designResult.totalCost.toFixed(3));
  
  // Example 2: Implementation task
  const implementationTask: OrchestrationTask = {
    id: 'event-system-implementation',
    type: 'implementation',
    description: 'Implement the core event system based on the approved design',
    requiredAgents: ['code-builder', 'system-architect'],
    context: {
      architecture: designResult.results.finalDesign,
      testRequirements: [
        'Unit tests for all components',
        'Integration tests for pub/sub',
        'Performance benchmarks',
        'Chaos testing scenarios'
      ]
    },
    priority: 'high',
    dependencies: ['event-system-design']
  };
  
  console.log('\n💻 Executing implementation task...');
  const implResult = await society.executeClaudeTask(implementationTask);
  console.log('Implementation completed:', implResult.success ? '✅' : '❌');
  
  // Example 3: Learning synthesis task
  const learningTask: OrchestrationTask = {
    id: 'pattern-extraction',
    type: 'learning',
    description: 'Extract reusable patterns from our event system design',
    requiredAgents: ['learning-coordinator', 'system-architect'],
    context: {
      knowledgeSources: [
        {
          agentId: 'system-architect',
          knowledge: designResult.results.finalDesign
        },
        {
          agentId: 'code-builder',
          knowledge: implResult.results.code
        }
      ]
    },
    priority: 'normal'
  };
  
  console.log('\n🧠 Executing learning synthesis...');
  const learningResult = await society.executeClaudeTask(learningTask);
  console.log('Learning synthesis completed:', learningResult.success ? '✅' : '❌');
  
  // Show final stats
  console.log('\n📊 Final Claude Stats:', society.getClaudeStats());
  
  // Set up interactive commands
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'Enhanced AI Society> '
  });
  
  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║                  Enhanced Commands Available:                  ║
  ╠═══════════════════════════════════════════════════════════════╣
  ║  claude-task <type> <desc>: Execute a Claude-enhanced task    ║
  ║  claude-stats: Show Claude usage statistics                   ║
  ║  claude-history: Show task history                            ║
  ║  status: Show society status                                  ║
  ║  exit: End session                                            ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
  
  rl.prompt();
  
  rl.on('line', async (line: string) => {
    const [command, ...args] = line.trim().split(' ');
    
    switch (command) {
      case 'claude-task':
        const taskType = args[0] as any;
        const description = args.slice(1).join(' ');
        
        if (!taskType || !description) {
          console.log('Usage: claude-task <type> <description>');
          break;
        }
        
        const newTask: OrchestrationTask = {
          id: `user-task-${Date.now()}`,
          type: taskType,
          description,
          requiredAgents: ['system-architect', 'code-builder', 'ethics-guardian', 'learning-coordinator'],
          context: {},
          priority: 'normal'
        };
        
        console.log('🎯 Executing Claude task...');
        const result = await society.executeClaudeTask(newTask);
        console.log('Result:', result.success ? 'Success' : 'Failed');
        console.log('Cost: $', result.totalCost.toFixed(3));
        break;
        
      case 'claude-stats':
        console.log('\n📊 Claude Usage Statistics:', society.getClaudeStats());
        break;
        
      case 'claude-history':
        const history = society.claudeOrchestrator?.getTaskHistory() || [];
        console.log('\n📜 Task History:');
        history.forEach(task => {
          console.log(`- ${task.taskId}: ${task.success ? '✅' : '❌'} Cost: $${task.totalCost.toFixed(3)}`);
        });
        break;
        
      case 'status':
        console.log('\n📊 AI Society Status:', society.getStatus());
        break;
        
      case 'exit':
        console.log('\n👋 Ending enhanced AI Society session...');
        await society.stop();
        process.exit(0);
        break;
        
      default:
        console.log('Unknown command. Try: claude-task, claude-stats, claude-history, status, exit');
    }
    
    rl.prompt();
  });
  
  process.on('SIGINT', async () => {
    console.log('\n\n👋 Ending enhanced session...');
    await society.stop();
    process.exit(0);
  });
}

if (require.main === module) {
  runEnhancedSession().catch(console.error);
}