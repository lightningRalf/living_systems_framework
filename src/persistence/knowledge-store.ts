import { Pattern, Learning } from '../agents/founding/types';

export interface KnowledgeNode {
  id: string;
  type: 'concept' | 'pattern' | 'learning' | 'fact' | 'relationship';
  content: any;
  metadata: {
    source: string;
    timestamp: Date;
    confidence: number;
    usage_count: number;
    last_accessed: Date;
  };
  embeddings?: number[];
  connections: string[];
}

export interface KnowledgeEdge {
  id: string;
  from: string;
  to: string;
  type: 'semantic' | 'causal' | 'temporal' | 'hierarchical';
  strength: number;
  metadata: {
    created: Date;
    last_reinforced: Date;
    evidence_count: number;
  };
}

export interface KnowledgeCluster {
  id: string;
  name: string;
  nodes: string[];
  centroid?: number[];
  coherence: number;
  domain: string;
}

export class KnowledgeStore {
  private nodes: Map<string, KnowledgeNode> = new Map();
  private edges: Map<string, KnowledgeEdge> = new Map();
  private clusters: Map<string, KnowledgeCluster> = new Map();
  private embeddings: Map<string, number[]> = new Map();
  
  async addNode(node: KnowledgeNode): Promise<void> {
    this.nodes.set(node.id, node);
    if (node.embeddings) {
      this.embeddings.set(node.id, node.embeddings);
    }
    await this.updateClusters(node);
  }
  
  async addEdge(edge: KnowledgeEdge): Promise<void> {
    this.edges.set(edge.id, edge);
    
    const fromNode = this.nodes.get(edge.from);
    const toNode = this.nodes.get(edge.to);
    
    if (fromNode && toNode) {
      if (!fromNode.connections.includes(edge.to)) {
        fromNode.connections.push(edge.to);
      }
      if (!toNode.connections.includes(edge.from)) {
        toNode.connections.push(edge.from);
      }
    }
  }
  
  async findRelated(
    nodeId: string,
    maxDistance: number = 2,
    minStrength: number = 0.5
  ): Promise<KnowledgeNode[]> {
    const visited = new Set<string>();
    const related: KnowledgeNode[] = [];
    const queue: { id: string; distance: number }[] = [{ id: nodeId, distance: 0 }];
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.id) || current.distance > maxDistance) continue;
      
      visited.add(current.id);
      const node = this.nodes.get(current.id);
      
      if (node && current.id !== nodeId) {
        related.push(node);
      }
      
      if (node && current.distance < maxDistance) {
        for (const connection of node.connections) {
          const edge = this.findEdge(current.id, connection);
          if (edge && edge.strength >= minStrength) {
            queue.push({ id: connection, distance: current.distance + 1 });
          }
        }
      }
    }
    
    return related;
  }
  
  async searchBySimilarity(
    query: any,
    topK: number = 10,
    threshold: number = 0.7
  ): Promise<KnowledgeNode[]> {
    const queryEmbedding = await this.generateEmbedding(query);
    const similarities: { node: KnowledgeNode; similarity: number }[] = [];
    
    for (const [nodeId, embedding] of this.embeddings.entries()) {
      const similarity = this.cosineSimilarity(queryEmbedding, embedding);
      if (similarity >= threshold) {
        const node = this.nodes.get(nodeId);
        if (node) {
          similarities.push({ node, similarity });
        }
      }
    }
    
    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .map(s => s.node);
  }
  
  async integratePattern(pattern: Pattern, source: string): Promise<KnowledgeNode> {
    const node: KnowledgeNode = {
      id: `pattern-${pattern.id}`,
      type: 'pattern',
      content: pattern,
      metadata: {
        source,
        timestamp: new Date(),
        confidence: 0.8,
        usage_count: 0,
        last_accessed: new Date()
      },
      embeddings: await this.generateEmbedding(pattern),
      connections: []
    };
    
    await this.addNode(node);
    await this.findAndConnectRelated(node);
    
    return node;
  }
  
  async integrateLearning(learning: Learning, source: string): Promise<KnowledgeNode> {
    const node: KnowledgeNode = {
      id: `learning-${learning.id}`,
      type: 'learning',
      content: learning,
      metadata: {
        source,
        timestamp: learning.timestamp,
        confidence: learning.impact === 'high' ? 0.9 : 0.7,
        usage_count: 0,
        last_accessed: new Date()
      },
      embeddings: await this.generateEmbedding(learning),
      connections: []
    };
    
    await this.addNode(node);
    await this.findAndConnectRelated(node);
    
    return node;
  }
  
  async reinforceConnection(fromId: string, toId: string): Promise<void> {
    const edge = this.findEdge(fromId, toId);
    if (edge) {
      edge.strength = Math.min(1.0, edge.strength + 0.1);
      edge.metadata.last_reinforced = new Date();
      edge.metadata.evidence_count++;
    }
  }
  
  async getCluster(nodeId: string): Promise<KnowledgeCluster | undefined> {
    for (const cluster of this.clusters.values()) {
      if (cluster.nodes.includes(nodeId)) {
        return cluster;
      }
    }
    return undefined;
  }
  
  async exportKnowledgeGraph(): Promise<{
    nodes: KnowledgeNode[];
    edges: KnowledgeEdge[];
    clusters: KnowledgeCluster[];
  }> {
    return {
      nodes: Array.from(this.nodes.values()),
      edges: Array.from(this.edges.values()),
      clusters: Array.from(this.clusters.values())
    };
  }
  
  async importKnowledgeGraph(data: {
    nodes: KnowledgeNode[];
    edges: KnowledgeEdge[];
    clusters?: KnowledgeCluster[];
  }): Promise<void> {
    for (const node of data.nodes) {
      this.nodes.set(node.id, node);
      if (node.embeddings) {
        this.embeddings.set(node.id, node.embeddings);
      }
    }
    
    for (const edge of data.edges) {
      this.edges.set(edge.id, edge);
    }
    
    if (data.clusters) {
      for (const cluster of data.clusters) {
        this.clusters.set(cluster.id, cluster);
      }
    }
  }
  
  private findEdge(from: string, to: string): KnowledgeEdge | undefined {
    for (const edge of this.edges.values()) {
      if ((edge.from === from && edge.to === to) ||
          (edge.from === to && edge.to === from)) {
        return edge;
      }
    }
    return undefined;
  }
  
  private async updateClusters(node: KnowledgeNode): Promise<void> {
    const nearestCluster = await this.findNearestCluster(node);
    
    if (nearestCluster && nearestCluster.coherence > 0.7) {
      nearestCluster.nodes.push(node.id);
      await this.recalculateClusterCentroid(nearestCluster);
    } else {
      await this.createNewCluster(node);
    }
  }
  
  private async findNearestCluster(node: KnowledgeNode): Promise<KnowledgeCluster | undefined> {
    if (!node.embeddings) return undefined;
    
    let nearestCluster: KnowledgeCluster | undefined;
    let maxSimilarity = 0;
    
    for (const cluster of this.clusters.values()) {
      if (cluster.centroid) {
        const similarity = this.cosineSimilarity(node.embeddings, cluster.centroid);
        if (similarity > maxSimilarity) {
          maxSimilarity = similarity;
          nearestCluster = cluster;
        }
      }
    }
    
    return nearestCluster;
  }
  
  private async recalculateClusterCentroid(cluster: KnowledgeCluster): Promise<void> {
    const embeddings: number[][] = [];
    
    for (const nodeId of cluster.nodes) {
      const embedding = this.embeddings.get(nodeId);
      if (embedding) {
        embeddings.push(embedding);
      }
    }
    
    if (embeddings.length > 0) {
      cluster.centroid = this.calculateCentroid(embeddings);
      cluster.coherence = this.calculateCoherence(embeddings, cluster.centroid);
    }
  }
  
  private async createNewCluster(node: KnowledgeNode): Promise<void> {
    const cluster: KnowledgeCluster = {
      id: `cluster-${Date.now()}`,
      name: `Cluster around ${node.type}`,
      nodes: [node.id],
      centroid: node.embeddings,
      coherence: 1.0,
      domain: node.type
    };
    
    this.clusters.set(cluster.id, cluster);
  }
  
  private async findAndConnectRelated(node: KnowledgeNode): Promise<void> {
    const similar = await this.searchBySimilarity(node.content, 5, 0.6);
    
    for (const relatedNode of similar) {
      if (relatedNode.id !== node.id) {
        const edge: KnowledgeEdge = {
          id: `edge-${node.id}-${relatedNode.id}`,
          from: node.id,
          to: relatedNode.id,
          type: 'semantic',
          strength: 0.5,
          metadata: {
            created: new Date(),
            last_reinforced: new Date(),
            evidence_count: 1
          }
        };
        
        await this.addEdge(edge);
      }
    }
  }
  
  private async generateEmbedding(content: any): Promise<number[]> {
    const text = JSON.stringify(content);
    const hash = this.simpleHash(text);
    const embedding: number[] = [];
    
    for (let i = 0; i < 128; i++) {
      embedding.push((hash * (i + 1)) % 1000 / 1000);
    }
    
    return embedding;
  }
  
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
  
  private calculateCentroid(embeddings: number[][]): number[] {
    const dim = embeddings[0].length;
    const centroid: number[] = new Array(dim).fill(0);
    
    for (const embedding of embeddings) {
      for (let i = 0; i < dim; i++) {
        centroid[i] += embedding[i];
      }
    }
    
    for (let i = 0; i < dim; i++) {
      centroid[i] /= embeddings.length;
    }
    
    return centroid;
  }
  
  private calculateCoherence(embeddings: number[][], centroid: number[]): number {
    let totalSimilarity = 0;
    
    for (const embedding of embeddings) {
      totalSimilarity += this.cosineSimilarity(embedding, centroid);
    }
    
    return totalSimilarity / embeddings.length;
  }
  
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }
}