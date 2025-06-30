export * from './types';
export { SystemArchitect } from './system-architect';
export { CodeBuilder } from './code-builder';
export { EthicsGuardian } from './ethics-guardian';
export { LearningCoordinator } from './learning-coordinator';

import { SystemArchitect } from './system-architect';
import { CodeBuilder } from './code-builder';
import { EthicsGuardian } from './ethics-guardian';
import { LearningCoordinator } from './learning-coordinator';
import { BaseAgent } from './types';

export const createFoundingAgents = async (): Promise<BaseAgent[]> => {
  const agents = [
    new SystemArchitect(),
    new CodeBuilder(),
    new EthicsGuardian(),
    new LearningCoordinator()
  ];
  
  await Promise.all(agents.map(agent => agent.initialize()));
  
  return agents;
};