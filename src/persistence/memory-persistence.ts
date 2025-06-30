import { AgentMemory, Pattern, Learning } from '../agents/founding/types';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';

export interface PersistenceConfig {
  basePath: string;
  autoSaveInterval?: number;
  compressionEnabled?: boolean;
  maxHistorySize?: number;
}

export interface MemorySnapshot {
  agentId: string;
  timestamp: Date;
  version: string;
  memory: {
    shortTerm: Array<[string, any]>;
    longTerm: Array<[string, any]>;
    patterns: Array<[string, Pattern]>;
    learnings: Learning[];
  };
  metadata: {
    sessionCount: number;
    totalLearnings: number;
    lastActive: Date;
  };
}

export class MemoryPersistence {
  private config: Required<PersistenceConfig>;
  private saveTimers: Map<string, NodeJS.Timeout> = new Map();
  private memoryVersions: Map<string, MemorySnapshot[]> = new Map();
  
  constructor(config: PersistenceConfig) {
    this.config = {
      basePath: config.basePath,
      autoSaveInterval: config.autoSaveInterval || 300000, // 5 minutes
      compressionEnabled: config.compressionEnabled ?? true,
      maxHistorySize: config.maxHistorySize || 10
    };
    
    this.ensureDirectoryStructure();
  }
  
  private async ensureDirectoryStructure(): Promise<void> {
    const dirs = [
      this.config.basePath,
      join(this.config.basePath, 'agents'),
      join(this.config.basePath, 'snapshots'),
      join(this.config.basePath, 'shared')
    ];
    
    for (const dir of dirs) {
      if (!existsSync(dir)) {
        await mkdir(dir, { recursive: true });
      }
    }
  }
  
  async saveAgentMemory(agentId: string, memory: AgentMemory): Promise<void> {
    const snapshot: MemorySnapshot = {
      agentId,
      timestamp: new Date(),
      version: '1.0.0',
      memory: {
        shortTerm: Array.from(memory.shortTerm.entries()),
        longTerm: Array.from(memory.longTerm.entries()),
        patterns: Array.from(memory.patterns.entries()),
        learnings: memory.learnings
      },
      metadata: {
        sessionCount: this.getSessionCount(agentId) + 1,
        totalLearnings: memory.learnings.length,
        lastActive: new Date()
      }
    };
    
    await this.persistSnapshot(snapshot);
    
    this.addToHistory(agentId, snapshot);
    
    if (this.config.autoSaveInterval > 0) {
      this.scheduleAutoSave(agentId, memory);
    }
  }
  
  async loadAgentMemory(agentId: string): Promise<AgentMemory | null> {
    const snapshotPath = this.getSnapshotPath(agentId);
    
    if (!existsSync(snapshotPath)) {
      return null;
    }
    
    try {
      const data = await readFile(snapshotPath, 'utf-8');
      const snapshot: MemorySnapshot = JSON.parse(data, this.reviver);
      
      return {
        shortTerm: new Map(snapshot.memory.shortTerm),
        longTerm: new Map(snapshot.memory.longTerm),
        patterns: new Map(snapshot.memory.patterns),
        learnings: snapshot.memory.learnings
      };
    } catch (error) {
      console.error(`Failed to load memory for agent ${agentId}:`, error);
      return null;
    }
  }
  
  async saveSharedKnowledge(key: string, data: any): Promise<void> {
    const sharedPath = join(this.config.basePath, 'shared', `${key}.json`);
    const content = JSON.stringify(data, this.replacer, 2);
    
    await writeFile(sharedPath, content, 'utf-8');
  }
  
  async loadSharedKnowledge(key: string): Promise<any | null> {
    const sharedPath = join(this.config.basePath, 'shared', `${key}.json`);
    
    if (!existsSync(sharedPath)) {
      return null;
    }
    
    try {
      const data = await readFile(sharedPath, 'utf-8');
      return JSON.parse(data, this.reviver);
    } catch (error) {
      console.error(`Failed to load shared knowledge ${key}:`, error);
      return null;
    }
  }
  
  async createBackup(agentId: string): Promise<string> {
    const memory = await this.loadAgentMemory(agentId);
    if (!memory) {
      throw new Error(`No memory found for agent ${agentId}`);
    }
    
    const backupId = `backup-${Date.now()}`;
    const backupPath = join(
      this.config.basePath,
      'snapshots',
      agentId,
      `${backupId}.json`
    );
    
    const snapshot: MemorySnapshot = {
      agentId,
      timestamp: new Date(),
      version: '1.0.0',
      memory: {
        shortTerm: Array.from(memory.shortTerm.entries()),
        longTerm: Array.from(memory.longTerm.entries()),
        patterns: Array.from(memory.patterns.entries()),
        learnings: memory.learnings
      },
      metadata: {
        sessionCount: this.getSessionCount(agentId),
        totalLearnings: memory.learnings.length,
        lastActive: new Date()
      }
    };
    
    await mkdir(join(this.config.basePath, 'snapshots', agentId), { recursive: true });
    await writeFile(backupPath, JSON.stringify(snapshot, this.replacer, 2), 'utf-8');
    
    return backupId;
  }
  
  async restoreFromBackup(agentId: string, backupId: string): Promise<AgentMemory> {
    const backupPath = join(
      this.config.basePath,
      'snapshots',
      agentId,
      `${backupId}.json`
    );
    
    if (!existsSync(backupPath)) {
      throw new Error(`Backup ${backupId} not found for agent ${agentId}`);
    }
    
    const data = await readFile(backupPath, 'utf-8');
    const snapshot: MemorySnapshot = JSON.parse(data, this.reviver);
    
    const memory: AgentMemory = {
      shortTerm: new Map(snapshot.memory.shortTerm),
      longTerm: new Map(snapshot.memory.longTerm),
      patterns: new Map(snapshot.memory.patterns),
      learnings: snapshot.memory.learnings
    };
    
    await this.saveAgentMemory(agentId, memory);
    
    return memory;
  }
  
  async mergeMemories(
    targetAgentId: string,
    sourceAgentIds: string[]
  ): Promise<AgentMemory> {
    const targetMemory = await this.loadAgentMemory(targetAgentId) || {
      shortTerm: new Map(),
      longTerm: new Map(),
      patterns: new Map(),
      learnings: []
    };
    
    for (const sourceId of sourceAgentIds) {
      const sourceMemory = await this.loadAgentMemory(sourceId);
      if (sourceMemory) {
        sourceMemory.longTerm.forEach((value, key) => {
          if (!targetMemory.longTerm.has(key)) {
            targetMemory.longTerm.set(key, value);
          }
        });
        
        sourceMemory.patterns.forEach((pattern, key) => {
          if (!targetMemory.patterns.has(key)) {
            targetMemory.patterns.set(key, pattern);
          } else {
            const existing = targetMemory.patterns.get(key)!;
            if (pattern.successRate > existing.successRate) {
              targetMemory.patterns.set(key, pattern);
            }
          }
        });
        
        targetMemory.learnings.push(...sourceMemory.learnings);
      }
    }
    
    targetMemory.learnings.sort((a, b) => 
      b.timestamp.getTime() - a.timestamp.getTime()
    );
    
    await this.saveAgentMemory(targetAgentId, targetMemory);
    
    return targetMemory;
  }
  
  stopAutoSave(agentId: string): void {
    const timer = this.saveTimers.get(agentId);
    if (timer) {
      clearInterval(timer);
      this.saveTimers.delete(agentId);
    }
  }
  
  async getAgentHistory(agentId: string): Promise<MemorySnapshot[]> {
    return this.memoryVersions.get(agentId) || [];
  }
  
  private async persistSnapshot(snapshot: MemorySnapshot): Promise<void> {
    const agentPath = join(this.config.basePath, 'agents', snapshot.agentId);
    await mkdir(agentPath, { recursive: true });
    
    const filePath = join(agentPath, 'memory.json');
    const content = JSON.stringify(snapshot, this.replacer, 2);
    
    if (this.config.compressionEnabled) {
      // In production, implement compression here
    }
    
    await writeFile(filePath, content, 'utf-8');
  }
  
  private getSnapshotPath(agentId: string): string {
    return join(this.config.basePath, 'agents', agentId, 'memory.json');
  }
  
  private getSessionCount(agentId: string): number {
    const history = this.memoryVersions.get(agentId) || [];
    return history.length > 0 ? history[0].metadata.sessionCount : 0;
  }
  
  private scheduleAutoSave(agentId: string, memory: AgentMemory): void {
    this.stopAutoSave(agentId);
    
    const timer = setInterval(async () => {
      await this.saveAgentMemory(agentId, memory);
    }, this.config.autoSaveInterval);
    
    this.saveTimers.set(agentId, timer);
  }
  
  private addToHistory(agentId: string, snapshot: MemorySnapshot): void {
    if (!this.memoryVersions.has(agentId)) {
      this.memoryVersions.set(agentId, []);
    }
    
    const history = this.memoryVersions.get(agentId)!;
    history.unshift(snapshot);
    
    if (history.length > this.config.maxHistorySize) {
      history.pop();
    }
  }
  
  private replacer(key: string, value: any): any {
    if (value instanceof Date) {
      return { _type: 'Date', value: value.toISOString() };
    }
    if (value instanceof Map) {
      return { _type: 'Map', value: Array.from(value.entries()) };
    }
    return value;
  }
  
  private reviver(key: string, value: any): any {
    if (value && value._type === 'Date') {
      return new Date(value.value);
    }
    if (value && value._type === 'Map') {
      return new Map(value.value);
    }
    return value;
  }
}