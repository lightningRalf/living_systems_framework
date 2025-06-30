import { BaseAgent } from '../agents/founding/types';
import { KnowledgeStore } from './knowledge-store';
import { MemoryPersistence } from './memory-persistence';
import { CommunicationBus } from '../communication/communication-bus';

export interface SessionConfig {
  sessionId: string;
  persistencePath: string;
  autoSaveEnabled: boolean;
  autoSaveInterval?: number;
}

export interface SessionState {
  id: string;
  startTime: Date;
  agents: Map<string, BaseAgent>;
  knowledgeStore: KnowledgeStore;
  communicationBus: CommunicationBus;
  active: boolean;
  statistics: {
    messagesExchanged: number;
    patternsDiscovered: number;
    learningsGenerated: number;
    decisionsMADE: number;
  };
}

export class SessionManager {
  private persistence: MemoryPersistence;
  private knowledgeStore: KnowledgeStore;
  private sessions: Map<string, SessionState> = new Map();
  private currentSession: SessionState | null = null;
  
  constructor(config: SessionConfig) {
    this.persistence = new MemoryPersistence({
      basePath: config.persistencePath,
      autoSaveInterval: config.autoSaveEnabled ? (config.autoSaveInterval || 300000) : 0,
      compressionEnabled: true,
      maxHistorySize: 20
    });
    
    this.knowledgeStore = new KnowledgeStore();
  }
  
  async startSession(
    sessionId: string,
    agents: BaseAgent[],
    resumeFromPrevious: boolean = true
  ): Promise<SessionState> {
    if (this.currentSession?.active) {
      await this.endSession();
    }
    
    const communicationBus = new CommunicationBus();
    
    if (resumeFromPrevious) {
      await this.restoreAgentMemories(agents);
      await this.restoreKnowledgeGraph();
    }
    
    agents.forEach(agent => {
      communicationBus.registerAgent(agent);
    });
    
    const session: SessionState = {
      id: sessionId,
      startTime: new Date(),
      agents: new Map(agents.map(a => [a.id, a])),
      knowledgeStore: this.knowledgeStore,
      communicationBus,
      active: true,
      statistics: {
        messagesExchanged: 0,
        patternsDiscovered: 0,
        learningsGenerated: 0,
        decisionsMADE: 0
      }
    };
    
    this.sessions.set(sessionId, session);
    this.currentSession = session;
    
    this.setupSessionMonitoring(session);
    
    await this.saveSessionMetadata(session);
    
    return session;
  }
  
  async endSession(): Promise<void> {
    if (!this.currentSession) return;
    
    this.currentSession.active = false;
    
    await this.saveAllAgentMemories();
    await this.saveKnowledgeGraph();
    await this.saveSessionStatistics();
    
    for (const agent of this.currentSession.agents.values()) {
      this.persistence.stopAutoSave(agent.id);
    }
    
    this.currentSession = null;
  }
  
  async saveCheckpoint(checkpointName: string): Promise<void> {
    if (!this.currentSession) {
      throw new Error('No active session');
    }
    
    const checkpointData = {
      sessionId: this.currentSession.id,
      timestamp: new Date(),
      name: checkpointName,
      statistics: { ...this.currentSession.statistics }
    };
    
    await this.persistence.saveSharedKnowledge(
      `checkpoint-${checkpointName}`,
      checkpointData
    );
    
    for (const agent of this.currentSession.agents.values()) {
      const backupId = await this.persistence.createBackup(agent.id);
      await this.persistence.saveSharedKnowledge(
        `checkpoint-${checkpointName}-${agent.id}`,
        { backupId }
      );
    }
    
    const knowledgeGraph = await this.knowledgeStore.exportKnowledgeGraph();
    await this.persistence.saveSharedKnowledge(
      `checkpoint-${checkpointName}-knowledge`,
      knowledgeGraph
    );
  }
  
  async restoreFromCheckpoint(checkpointName: string): Promise<SessionState> {
    const checkpointData = await this.persistence.loadSharedKnowledge(
      `checkpoint-${checkpointName}`
    );
    
    if (!checkpointData) {
      throw new Error(`Checkpoint ${checkpointName} not found`);
    }
    
    const agents: BaseAgent[] = [];
    
    for (const [agentId, agent] of this.currentSession?.agents || new Map()) {
      const agentCheckpoint = await this.persistence.loadSharedKnowledge(
        `checkpoint-${checkpointName}-${agentId}`
      );
      
      if (agentCheckpoint?.backupId) {
        const memory = await this.persistence.restoreFromBackup(
          agentId,
          agentCheckpoint.backupId
        );
        agent.memory = memory;
      }
      
      agents.push(agent);
    }
    
    const knowledgeData = await this.persistence.loadSharedKnowledge(
      `checkpoint-${checkpointName}-knowledge`
    );
    
    if (knowledgeData) {
      await this.knowledgeStore.importKnowledgeGraph(knowledgeData);
    }
    
    return await this.startSession(checkpointData.sessionId, agents, false);
  }
  
  async getSessionHistory(): Promise<any[]> {
    const history = await this.persistence.loadSharedKnowledge('session-history') || [];
    return history;
  }
  
  getActiveSession(): SessionState | null {
    return this.currentSession;
  }
  
  async syncKnowledgeAcrossAgents(): Promise<void> {
    if (!this.currentSession) return;
    
    for (const agent of this.currentSession.agents.values()) {
      for (const pattern of agent.memory.patterns.values()) {
        await this.knowledgeStore.integratePattern(pattern, agent.id);
      }
      
      for (const learning of agent.memory.learnings) {
        await this.knowledgeStore.integrateLearning(learning, agent.id);
      }
    }
    
    const knowledgeGraph = await this.knowledgeStore.exportKnowledgeGraph();
    
    for (const agent of this.currentSession.agents.values()) {
      agent.memory.longTerm.set('collective-knowledge', {
        nodeCount: knowledgeGraph.nodes.length,
        edgeCount: knowledgeGraph.edges.length,
        clusterCount: knowledgeGraph.clusters.length,
        lastSync: new Date()
      });
    }
  }
  
  private async restoreAgentMemories(agents: BaseAgent[]): Promise<void> {
    for (const agent of agents) {
      const savedMemory = await this.persistence.loadAgentMemory(agent.id);
      if (savedMemory) {
        agent.memory = savedMemory;
      }
    }
  }
  
  private async restoreKnowledgeGraph(): Promise<void> {
    const savedGraph = await this.persistence.loadSharedKnowledge('knowledge-graph');
    if (savedGraph) {
      await this.knowledgeStore.importKnowledgeGraph(savedGraph);
    }
  }
  
  private async saveAllAgentMemories(): Promise<void> {
    if (!this.currentSession) return;
    
    for (const agent of this.currentSession.agents.values()) {
      await this.persistence.saveAgentMemory(agent.id, agent.memory);
    }
  }
  
  private async saveKnowledgeGraph(): Promise<void> {
    const graph = await this.knowledgeStore.exportKnowledgeGraph();
    await this.persistence.saveSharedKnowledge('knowledge-graph', graph);
  }
  
  private async saveSessionStatistics(): Promise<void> {
    if (!this.currentSession) return;
    
    const sessionSummary = {
      id: this.currentSession.id,
      startTime: this.currentSession.startTime,
      endTime: new Date(),
      duration: Date.now() - this.currentSession.startTime.getTime(),
      statistics: this.currentSession.statistics,
      agents: Array.from(this.currentSession.agents.keys())
    };
    
    const history = await this.persistence.loadSharedKnowledge('session-history') || [];
    history.push(sessionSummary);
    
    if (history.length > 100) {
      history.shift();
    }
    
    await this.persistence.saveSharedKnowledge('session-history', history);
  }
  
  private async saveSessionMetadata(session: SessionState): Promise<void> {
    const metadata = {
      id: session.id,
      startTime: session.startTime,
      agents: Array.from(session.agents.keys()),
      active: session.active
    };
    
    await this.persistence.saveSharedKnowledge('current-session', metadata);
  }
  
  private setupSessionMonitoring(session: SessionState): void {
    session.communicationBus.subscribe('all', (message) => {
      session.statistics.messagesExchanged++;
    });
    
    session.communicationBus.subscribe('knowledge', (message) => {
      if (message.content.type === 'pattern') {
        session.statistics.patternsDiscovered++;
      } else if (message.content.type === 'learning') {
        session.statistics.learningsGenerated++;
      }
    });
    
    session.communicationBus.subscribe('decision', (message) => {
      session.statistics.decisionsMADE++;
    });
    
    setInterval(async () => {
      if (session.active) {
        await this.syncKnowledgeAcrossAgents();
      }
    }, 60000);
  }
}