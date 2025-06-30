import type { SDKMessage } from '@anthropic-ai/claude-code';

export interface ClaudeAgentConfig {
  agentId: string;
  systemPrompt: string;
  appendSystemPrompt?: string;
  allowedTools?: string[];
  maxTurns?: number;
  outputFormat?: 'text' | 'json' | 'stream-json';
  cwd?: string;
  permissionMode?: 'default' | 'acceptEdits' | 'bypassPermissions' | 'plan';
}

export interface ClaudeSession {
  sessionId: string;
  agentId: string;
  startTime: Date;
  messages: SDKMessage[];
  totalCostUSD: number;
  active: boolean;
}

export interface ClaudeQueryOptions {
  prompt: string;
  continueSession?: boolean;
  sessionId?: string;
  maxTurns?: number;
  tools?: string[];
  outputFormat?: 'text' | 'json' | 'stream-json';
}

export interface ClaudeResponse {
  result: string;
  sessionId: string;
  messages: SDKMessage[];
  cost: number;
  duration: number;
  success: boolean;
  error?: string;
}

export interface AgentClaudeProfile {
  agentId: string;
  systemPrompt: string;
  specializedTools: string[];
  preferredOutputFormat: 'text' | 'json' | 'stream-json';
  typicalMaxTurns: number;
  costLimit?: number;
}