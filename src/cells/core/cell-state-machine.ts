import { CellState, CellStateTransition, CellContext } from './cell-types';
import { EventEmitter } from 'events';

export class CellStateMachine extends EventEmitter {
  private currentState: CellState;
  private transitions: Map<string, CellStateTransition[]>;
  private stateHistory: StateHistoryEntry[];
  private locked: boolean = false;

  constructor(initialState: CellState = CellState.INITIALIZING) {
    super();
    this.currentState = initialState;
    this.transitions = new Map();
    this.stateHistory = [];
    this.defineTransitions();
  }

  private defineTransitions(): void {
    // Initialize -> Idle
    this.addTransition({
      from: CellState.INITIALIZING,
      to: CellState.IDLE,
      trigger: 'initialized',
      condition: (ctx) => this.checkHealth(ctx) > 0.5
    });

    // Idle -> Sensing
    this.addTransition({
      from: CellState.IDLE,
      to: CellState.SENSING,
      trigger: 'sense',
      condition: (ctx) => ctx.capabilities.some(c => c.type === 'sense')
    });

    // Sensing -> Processing
    this.addTransition({
      from: CellState.SENSING,
      to: CellState.PROCESSING,
      trigger: 'dataReceived',
      condition: (ctx) => Object.keys(ctx.environment.sensors).length > 0
    });

    // Processing -> Deciding
    this.addTransition({
      from: CellState.PROCESSING,
      to: CellState.DECIDING,
      trigger: 'processed',
      condition: (ctx) => ctx.goals.length > 0
    });

    // Deciding -> Acting
    this.addTransition({
      from: CellState.DECIDING,
      to: CellState.ACTING,
      trigger: 'decisionMade',
      condition: (ctx) => ctx.capabilities.some(c => c.type === 'act')
    });

    // Acting -> Learning
    this.addTransition({
      from: CellState.ACTING,
      to: CellState.LEARNING,
      trigger: 'actionComplete',
      condition: (ctx) => ctx.memory.recent.length > 0
    });

    // Learning -> Idle
    this.addTransition({
      from: CellState.LEARNING,
      to: CellState.IDLE,
      trigger: 'learningComplete'
    });

    // Any state -> Collaborating
    for (const state of Object.values(CellState)) {
      if (state !== CellState.COLLABORATING && state !== CellState.TERMINATING) {
        this.addTransition({
          from: state as CellState,
          to: CellState.COLLABORATING,
          trigger: 'collaborationRequest',
          condition: (ctx) => ctx.environment.neighbors.length > 0
        });
      }
    }

    // Collaborating -> Previous state
    this.addTransition({
      from: CellState.COLLABORATING,
      to: CellState.IDLE,
      trigger: 'collaborationComplete'
    });

    // Any state -> Evolving
    for (const state of Object.values(CellState)) {
      if (state !== CellState.EVOLVING && state !== CellState.TERMINATING) {
        this.addTransition({
          from: state as CellState,
          to: CellState.EVOLVING,
          trigger: 'evolutionTrigger',
          condition: (ctx) => this.checkEvolutionConditions(ctx)
        });
      }
    }

    // Evolving -> Idle
    this.addTransition({
      from: CellState.EVOLVING,
      to: CellState.IDLE,
      trigger: 'evolutionComplete'
    });

    // Any state -> Hibernating
    for (const state of Object.values(CellState)) {
      if (state !== CellState.HIBERNATING && state !== CellState.TERMINATING) {
        this.addTransition({
          from: state as CellState,
          to: CellState.HIBERNATING,
          trigger: 'hibernate',
          condition: (ctx) => ctx.health.resources.energy < 0.2
        });
      }
    }

    // Hibernating -> Idle
    this.addTransition({
      from: CellState.HIBERNATING,
      to: CellState.IDLE,
      trigger: 'awaken',
      condition: (ctx) => ctx.health.resources.energy > 0.5
    });

    // Any state -> Terminating
    for (const state of Object.values(CellState)) {
      if (state !== CellState.TERMINATING) {
        this.addTransition({
          from: state as CellState,
          to: CellState.TERMINATING,
          trigger: 'terminate',
          condition: (ctx) => ctx.health.overall < 0.1
        });
      }
    }
  }

  private addTransition(transition: CellStateTransition): void {
    const key = `${transition.from}-${transition.trigger}`;
    if (!this.transitions.has(key)) {
      this.transitions.set(key, []);
    }
    this.transitions.get(key)!.push(transition);
  }

  async transition(trigger: string, context: CellContext): Promise<boolean> {
    if (this.locked) {
      this.emit('transitionBlocked', { trigger, reason: 'state-locked' });
      return false;
    }

    const key = `${this.currentState}-${trigger}`;
    const possibleTransitions = this.transitions.get(key) || [];

    for (const transition of possibleTransitions) {
      if (!transition.condition || transition.condition(context)) {
        try {
          this.locked = true;
          
          // Record state change
          this.recordStateChange(transition, context);

          // Execute transition action if defined
          if (transition.action) {
            await transition.action(context);
          }

          // Update state
          const previousState = this.currentState;
          this.currentState = transition.to;

          // Emit events
          this.emit('stateChanged', {
            from: previousState,
            to: this.currentState,
            trigger,
            timestamp: Date.now()
          });

          return true;
        } catch (error) {
          this.emit('transitionError', { transition, error });
          return false;
        } finally {
          this.locked = false;
        }
      }
    }

    this.emit('transitionFailed', { 
      trigger, 
      currentState: this.currentState,
      reason: 'no-valid-transition' 
    });
    return false;
  }

  getState(): CellState {
    return this.currentState;
  }

  getStateHistory(): StateHistoryEntry[] {
    return [...this.stateHistory];
  }

  getValidTriggers(context: CellContext): string[] {
    const triggers: string[] = [];
    
    for (const [key, transitions] of this.transitions) {
      if (key.startsWith(`${this.currentState}-`)) {
        const trigger = key.substring(this.currentState.length + 1);
        if (transitions.some(t => !t.condition || t.condition(context))) {
          triggers.push(trigger);
        }
      }
    }
    
    return triggers;
  }

  canTransition(trigger: string, context: CellContext): boolean {
    const key = `${this.currentState}-${trigger}`;
    const possibleTransitions = this.transitions.get(key) || [];
    
    return possibleTransitions.some(t => !t.condition || t.condition(context));
  }

  private recordStateChange(transition: CellStateTransition, context: CellContext): void {
    this.stateHistory.push({
      from: transition.from,
      to: transition.to,
      trigger: transition.trigger,
      timestamp: Date.now(),
      health: context.health.overall,
      contextSnapshot: this.createContextSnapshot(context)
    });

    // Keep history size manageable
    if (this.stateHistory.length > 1000) {
      this.stateHistory = this.stateHistory.slice(-500);
    }
  }

  private createContextSnapshot(context: CellContext): any {
    return {
      goals: context.goals.length,
      neighbors: context.environment.neighbors.length,
      health: context.health.overall,
      resources: context.health.resources,
      patterns: context.memory.patterns.length,
      strategies: context.memory.strategies.length
    };
  }

  private checkHealth(context: CellContext): number {
    return context.health.overall;
  }

  private checkEvolutionConditions(context: CellContext): boolean {
    // Evolution triggers:
    // 1. Sufficient experience
    if (context.memory.recent.length < 100) return false;
    
    // 2. Performance plateau detected
    const recentStrategies = context.memory.strategies.slice(-10);
    const avgSuccess = recentStrategies.reduce((sum, s) => sum + s.successRate, 0) / recentStrategies.length;
    if (avgSuccess > 0.8) return false; // Still improving
    
    // 3. Resource availability
    if (context.health.resources.cpu < 0.5 || context.health.resources.memory < 0.5) return false;
    
    return true;
  }

  // Visualization helper
  toDiagram(): string {
    const states = Object.values(CellState);
    const edges: string[] = [];
    
    for (const [key, transitions] of this.transitions) {
      for (const transition of transitions) {
        edges.push(`${transition.from} --[${transition.trigger}]--> ${transition.to}`);
      }
    }
    
    return `
StateMachine:
  Current: ${this.currentState}
  States: ${states.join(', ')}
  Transitions:
${edges.map(e => '    ' + e).join('\n')}
    `.trim();
  }
}

interface StateHistoryEntry {
  from: CellState;
  to: CellState;
  trigger: string;
  timestamp: number;
  health: number;
  contextSnapshot: any;
}