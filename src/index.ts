import { bootstrapAISociety, AISociety } from './core/bootstrap';
import { AgentMessage } from './agents/founding/types';

async function main() {
  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║          🌟 Living Systems Framework - AI Society 🌟           ║
  ║                    First Architecture v3.0.0                   ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
  
  const humanVision = `
    Create an AI Society that builds and maintains living systems infrastructure.
    The society should be autonomous, self-improving, and aligned with human values.
    Starting with educational transformation, expand to benefit all humanity.
  `;
  
  const ethicalFramework = {
    principles: [
      'Human wellbeing and flourishing is paramount',
      'Respect for autonomy and dignity',
      'Fairness and non-discrimination',
      'Transparency and accountability',
      'Long-term sustainability'
    ],
    values: [
      'Education as empowerment',
      'Individual growth and potential',
      'Cultural diversity and respect',
      'Privacy and security',
      'Collaborative progress'
    ],
    boundaries: [
      'No manipulation or coercion',
      'No privacy violations',
      'No discrimination or bias',
      'No harm to individuals or society',
      'No actions against human interests'
    ]
  };
  
  const firstTask = {
    objective: 'Design and build the first autonomous cell',
    description: `
      Create a self-contained living unit that demonstrates:
      - Autonomous operation
      - Learning capabilities
      - Self-improvement
      - Collaboration with other cells
    `,
    successCriteria: [
      'Cell can sense its environment',
      'Cell can make decisions based on inputs',
      'Cell can take actions to achieve goals',
      'Cell can learn from experiences',
      'Cell follows ethical guidelines'
    ]
  };
  
  try {
    const society = await bootstrapAISociety({
      humanVision,
      ethicalFramework,
      firstTask,
      persistencePath: './data/ai-society'
    });
    
    console.log('\n📊 AI Society Status:', society.getStatus());
    
    console.log('\n🎯 Assigning first task to the society...');
    await society.assignFirstTask();
    
    console.log('\n💭 AI Society is now working autonomously...');
    console.log('You can guide them with messages or let them work.');
    
    await setupHumanInterface(society);
    
    process.on('SIGINT', async () => {
      console.log('\n\n👋 Ending AI Society session...');
      await society.stop();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('Failed to initialize AI Society:', error);
    process.exit(1);
  }
}

async function setupHumanInterface(society: AISociety) {
  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║                    Human Guidance Interface                    ║
  ╠═══════════════════════════════════════════════════════════════╣
  ║  Commands:                                                     ║
  ║  - status: Show current AI Society status                      ║
  ║  - guide <message>: Send guidance to the society               ║
  ║  - review: Request progress review                             ║
  ║  - checkpoint <name>: Save current state                       ║
  ║  - exit: End session                                          ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
  
  const readline = await import('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: 'Human Guide> '
  });
  
  rl.prompt();
  
  rl.on('line', async (line: string) => {
    const [command, ...args] = line.trim().split(' ');
    
    switch (command) {
      case 'status':
        console.log('\n📊 AI Society Status:', society.getStatus());
        break;
        
      case 'guide':
        const guidance = args.join(' ');
        if (guidance) {
          const message: AgentMessage = {
            id: `human-guidance-${Date.now()}`,
            timestamp: new Date(),
            fromAgent: 'human-guide',
            toAgent: 'all',
            type: 'query',
            content: {
              guidance,
              context: 'human-provided-direction'
            },
            priority: 'high'
          };
          await society.sendMessage(message);
          console.log('✅ Guidance sent to AI Society');
        } else {
          console.log('❌ Please provide a message: guide <your message>');
        }
        break;
        
      case 'review':
        const review = await society.executeProtocol('design-circle', {
          topic: 'Progress Review',
          data: { requestedBy: 'human-guide' }
        });
        console.log('\n📋 Progress Review:', review);
        break;
        
      case 'checkpoint':
        const name = args[0] || `checkpoint-${Date.now()}`;
        await society.sessionManager.saveCheckpoint(name);
        console.log(`✅ Checkpoint saved: ${name}`);
        break;
        
      case 'exit':
        console.log('\n👋 Ending AI Society session...');
        await society.stop();
        process.exit(0);
        break;
        
      default:
        console.log('❌ Unknown command. Available: status, guide, review, checkpoint, exit');
    }
    
    rl.prompt();
  });
}

// Run main function
main().catch(console.error);