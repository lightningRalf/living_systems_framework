# Phase 1: Autonomous Cell Architecture

## Important Context for Implementation

### Existing Infrastructure to Utilize

1. **Claude SDK Integration** (`/src/integrations/claude-sdk/`)
   - `claude-adapter.ts` - Already has agent configs with system prompts
   - `enhanced-agent.ts` - Pattern for Claude-powered agents
   - `session-orchestrator.ts` - Multi-agent task coordination
   - Use these as foundation, don't recreate!

2. **Enhanced Bootstrap** (`/src/core/enhanced-bootstrap.ts`)
   - Already supports Claude-powered agents
   - Has MCP configuration support
   - Run with: `bun run examples/claude-enhanced-session.ts`

3. **Agent System Prompts** (already defined in `claude-adapter.ts`):
   - System Architect: Lines 24-50
   - Code Builder: Lines 54-78
   - Ethics Guardian: Lines 82-106
   - Learning Coordinator: Lines 110-132

### Core Architecture Understanding

- **AI Agents** = Claude SDK instances (NOT hardcoded logic)
- **Autonomous Cell** = Group of AI agents working together
- **Frameworks** = MCP tools that agents use (sensors, actuators, decision engines, learning systems)

## Implementation Approach: Frameworks as MCP Tools

### Key Insight
The designed frameworks (`/src/cells/*`) become MCP servers that Claude-powered agents can use as tools.

```mermaid
graph TD
    subgraph "Existing Claude-Enhanced Agents"
        SA[System Architect<br/>claude-adapter.ts:24-50]
        CB[Code Builder<br/>claude-adapter.ts:54-78]
        EG[Ethics Guardian<br/>claude-adapter.ts:82-106]
        LC[Learning Coordinator<br/>claude-adapter.ts:110-132]
    end
    
    subgraph "New MCP Servers (from designed frameworks)"
        MCP1[mcp__sensors<br/>from /src/cells/sensors/]
        MCP2[mcp__actuators<br/>from /src/cells/actuators/]
        MCP3[mcp__decision<br/>from /src/cells/decision/]
        MCP4[mcp__learning<br/>from /src/cells/learning/]
    end
    
    SA --> MCP1
    SA --> MCP3
    CB --> MCP2
    CB --> MCP1
    EG --> MCP3
    LC --> MCP4
    
    subgraph "Cell Formation"
        CELL[Autonomous Cell<br/>= Agents + Shared Goal]
    end
    
    SA --> CELL
    CB --> CELL
    EG --> CELL
    LC --> CELL
```

## Phase 1 Implementation Plan

### Week 1: MCP Server Creation
Transform designed frameworks into MCP servers:

1. **Sensor MCP Server** (`/src/mcp/sensor-server.ts`)
   - Base on `/src/cells/sensors/` types and base-sensor
   - Provide tools: monitor_file, monitor_process, monitor_resource
   - Enable agents to perceive their environment

2. **Actuator MCP Server** (`/src/mcp/actuator-server.ts`)
   - Base on `/src/cells/actuators/` types and base-actuator
   - Provide tools: write_file, execute_command, safe_modify
   - Include safety mechanisms and rollback support

3. **Decision MCP Server** (`/src/mcp/decision-server.ts`)
   - Base on `/src/cells/decision/` types
   - Provide tools: evaluate_options, manage_goals, apply_rules
   - Multi-strategy decision support

4. **Learning MCP Server** (`/src/mcp/learning-server.ts`)
   - Base on `/src/cells/learning/` types
   - Provide tools: extract_pattern, evolve_strategy, share_knowledge
   - Connect to existing KnowledgeStore

### Week 2: Integration with Enhanced Bootstrap

1. **Create MCP Configuration** (`/config/cell-mcp-servers.json`)
   ```json
   {
     "mcpServers": {
       "sensors": {
         "command": "bun",
         "args": ["run", "src/mcp/sensor-server.ts"]
       },
       "actuators": {
         "command": "bun", 
         "args": ["run", "src/mcp/actuator-server.ts"]
       },
       "decision": {
         "command": "bun",
         "args": ["run", "src/mcp/decision-server.ts"]
       },
       "learning": {
         "command": "bun",
         "args": ["run", "src/mcp/learning-server.ts"]
       }
     }
   }
   ```

2. **Update Enhanced Bootstrap**
   - Add MCP servers to `bootstrapEnhancedAISociety`
   - Configure allowed tools for each agent type
   - Test with: `bun run examples/claude-enhanced-session.ts --mcp-config config/cell-mcp-servers.json`

### Week 3: Cell Formation & Coordination

1. **Implement Cell Orchestration** (`/src/cells/cell-orchestrator.ts`)
   - Group agents with shared goals
   - Coordinate agent interactions via existing CommunicationBus
   - Use `SessionOrchestrator` as reference

2. **Create First Cell Task**
   ```typescript
   const cellTask: OrchestrationTask = {
     id: 'autonomous-monitoring-cell',
     type: 'cell-formation',
     description: 'Form a cell that monitors and organizes project files',
     requiredAgents: ['system-architect', 'code-builder', 'ethics-guardian', 'learning-coordinator'],
     context: {
       cellGoal: 'Maintain clean project structure',
       allowedTools: ['mcp__sensors__*', 'mcp__actuators__*', 'mcp__decision__*', 'mcp__learning__*']
     }
   };
   ```

### Week 4: Learning & Evolution

- Cells start using learning MCP tools
- Patterns extracted and stored in KnowledgeStore
- Strategies evolve based on success/failure
- Cross-cell knowledge sharing begins

### Week 5: Testing & Validation

- Test autonomous cell operation for 24+ hours
- Measure learning improvement (target: 20%)
- Validate multi-cell collaboration
- Document emergent behaviors

### Week 6: Integration & Demo

**Demo Scenarios:**
1. **Autonomous File Organization** - Cell monitors and organizes files
2. **Multi-Cell Code Analysis** - Cells collaborate to analyze codebase
3. **Learning Demonstration** - Show improvement over time
4. **Emergence Showcase** - Unexpected beneficial behaviors

## Success Criteria

- [ ] MCP servers expose framework capabilities to agents
- [ ] Claude-enhanced agents successfully use MCP tools
- [ ] Cells demonstrate autonomous operation
- [ ] Learning and evolution measurable
- [ ] Emergent behaviors documented

## Critical Path for New Context Window

1. Start with Week 1: Create MCP servers from designed frameworks
2. Use existing Claude SDK infrastructure - don't recreate
3. Focus on tool exposure, not agent recreation
4. Test with enhanced bootstrap immediately

---

**Next Steps**: In new context window, begin implementing MCP servers starting with sensor-server.ts