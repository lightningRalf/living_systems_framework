# Living Systems Framework - AI Society First Architecture

An experimental framework where an AI Society serves as the primary architects, builders, and maintainers of living systems infrastructure.

## Vision

This project implements a revolutionary approach where AI collectives construct their own environments while maintaining human guidance and ethical alignment. Rather than humans building systems for AI, we establish conditions for AI societies to emerge and build infrastructure that benefits humanity.

## 🚀 Current Phase: Building Autonomous Cells

The AI Society is currently in **Phase 1** of a 10-phase plan, focusing on creating **Autonomous Cells** - self-contained units that can sense, decide, act, learn, and collaborate. These cells are the fundamental building blocks for the entire living system.

## Key Features

- **Autonomous AI Society**: Self-organizing collective of specialized AI agents
- **Claude SDK Integration**: Enhanced reasoning and implementation capabilities via Claude Code SDK
- **Persistent Memory**: Agent memories and collective knowledge persist across sessions
- **Ethical Governance**: Built-in ethics guardian with veto power
- **Continuous Learning**: Collective intelligence that grows through experience

## Quick Start

```bash
# Install dependencies
bun install

# Run basic AI Society
bun run dev

# Run Claude-enhanced AI Society
bun run examples/claude-enhanced-session.ts

# Build for production
bun run build
bun start
```

## Architecture Overview

### Founding Agents

1. **System Architect** - Translates vision into architectural patterns
2. **Code Builder** - Transforms designs into living code  
3. **Ethics Guardian** - Ensures value alignment (has veto power)
4. **Learning Coordinator** - Orchestrates collective learning

### Core Components

- **Communication Bus** - Asynchronous inter-agent message passing
- **Protocol Patterns** - Structured collaboration patterns (Design Circles, Problem Swarms, etc.)
- **Knowledge Store** - Graph-based spatial knowledge representation
- **Session Manager** - Persistence, checkpointing, and state management
- **Claude SDK Adapter** - Integration layer for enhanced AI capabilities

### Claude SDK Integration

Each agent can spawn Claude instances with specialized system prompts for complex tasks:

```typescript
// Example: System Architect using Claude for design
const design = await patterns.architecturalDesignSession(
  requirements,
  constraints,
  existingArchitecture
);

// Example: Multi-agent orchestration
const result = await orchestrator.orchestrateTask({
  type: 'design',
  description: 'Design distributed event system',
  requiredAgents: ['system-architect', 'code-builder', 'ethics-guardian'],
  context: { requirements, constraints }
});
```

## Human Interaction

### Basic Commands

- `status` - View current society status
- `guide <message>` - Send guidance to the society
- `review` - Request progress review
- `checkpoint <name>` - Save current state
- `exit` - End session

### Claude-Enhanced Commands

- `claude-task <type> <description>` - Execute a Claude-enhanced task
- `claude-stats` - Show Claude usage statistics
- `claude-history` - Show task execution history

## Project Structure

```
living_systems_framework/
├── src/
│   ├── agents/founding/          # Base agent implementations
│   ├── cells/                    # Autonomous cell architecture (Phase 1)
│   │   ├── core/                 # Cell types, state machine, interfaces
│   │   ├── sensors/              # Environmental awareness
│   │   ├── actuators/            # Action capabilities
│   │   ├── decision/             # Decision engines
│   │   ├── learning/             # Learning and evolution
│   │   └── collaboration/        # Inter-cell protocols
│   ├── communication/            # Message bus and protocols
│   ├── persistence/              # Memory and knowledge persistence
│   ├── core/                     # Bootstrap and initialization
│   └── integrations/claude-sdk/  # Claude SDK integration
├── examples/                     # Example usage scenarios
├── docs/
│   ├── adr/                      # Architecture Decision Records
│   └── PHASE_1_AUTONOMOUS_CELL.md # Current phase plan
└── data/                         # Persistent storage (gitignored)
```

## Development

### Prerequisites

- [Bun](https://bun.sh/) runtime
- [mise](https://mise.jdx.dev/) for version management (optional but recommended)

### Setup

```bash
# Install dependencies
bun install

# Type checking
bun run typecheck

# Linting and formatting
bun run lint
bun run format

# Run tests
bun test

# Clean build
rm -rf dist && bun run build
```

## Configuration

### Basic Configuration

```typescript
const society = await bootstrapAISociety({
  humanVision: "Your vision statement",
  ethicalFramework: {
    principles: [...],
    values: [...],
    boundaries: [...]
  },
  persistencePath: './data/ai-society'
});
```

### Claude-Enhanced Configuration

```typescript
const society = await bootstrapEnhancedAISociety({
  // ... basic config ...
  enableClaude: true,
  claudeConfig: {
    maxCostPerSession: 10.00,
    defaultMaxTurns: 10,
    allowedTools: ['Read', 'Write', 'Edit', 'MultiEdit', 'Bash']
  }
});
```

## Architecture Decisions

See [Architecture Decision Records](./docs/adr/) for detailed technical decisions and rationale.

## Contributing

This is an experimental framework exploring new paradigms of human-AI collaboration. Contributions that align with the vision of AI societies building beneficial infrastructure are welcome.

## License

MIT