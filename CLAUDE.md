# Living Systems Framework - AI Society Project

## Project Context

This is the Living Systems Framework where an AI Society of specialized agents collaboratively builds and maintains infrastructure. The society consists of:

1. **System Architect** - Designs overall architecture
2. **Code Builder** - Implements designs in code
3. **Ethics Guardian** - Ensures ethical alignment (has veto power)
4. **Learning Coordinator** - Manages collective intelligence

## Current Phase: Building Autonomous Cells

We are in **Phase 1** of a 10-phase plan. The current goal is to build the first **Autonomous Cell** - a self-contained unit that can:
- Sense its environment
- Make decisions autonomously
- Take actions to achieve goals
- Learn from experiences
- Collaborate with other cells

## Key Project Structure

```
living_systems_framework/
├── src/
│   ├── agents/founding/      # AI Society agents
│   ├── communication/        # Message bus and protocols
│   ├── persistence/          # Memory and knowledge storage
│   ├── integrations/claude-sdk/  # Claude enhancement
│   └── cells/               # NEW - Autonomous cells (Phase 1)
├── docs/
│   ├── adr/                 # Architecture decisions
│   └── PHASE_1_AUTONOMOUS_CELL.md  # Current phase plan
└── examples/                # Usage examples
```

## Phase 1 Plan Summary

**Week 1**: Design autonomous cell architecture
**Week 2**: Implement minimal viable cell
**Week 3**: Add learning system
**Week 4**: Enable cell collaboration
**Week 5**: Create testing framework
**Week 6**: Integration and demonstration

## Development Guidelines

1. **AI Society First**: Let the agents design and build
2. **Test-Driven**: Write tests before implementation
3. **Ethical Alignment**: All decisions through Ethics Guardian
4. **Continuous Learning**: Capture all insights
5. **Claude Enhancement**: Use Claude for complex tasks

## Key Commands

```bash
# Run AI Society
bun run dev

# Run Claude-enhanced session
bun run examples/claude-enhanced-session.ts

# Type check
bun run typecheck

# Format code
bun run format
```

## Current Tasks

See `/docs/PHASE_1_AUTONOMOUS_CELL.md` for detailed Phase 1 plan.

The AI Society agents should collaborate to:
1. Design the cell architecture (System Architect leads)
2. Implement the design (Code Builder leads)
3. Ensure ethical alignment (Ethics Guardian reviews)
4. Extract patterns for reuse (Learning Coordinator synthesizes)

## Important Notes

- Cells are the building blocks for the entire system
- Each cell should be able to operate independently
- Cells learn and evolve over time
- Emergence is expected and encouraged
- Human provides vision and guidance, not implementation