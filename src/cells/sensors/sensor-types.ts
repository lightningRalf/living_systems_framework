import { SensorReading, CellContext } from '../core/cell-types';

/**
 * Sensor Framework Types
 * Enables cells to perceive their environment
 */

// Base sensor types
export enum SensorType {
  // Environmental sensors
  FILE_SYSTEM = 'file-system',
  PROCESS = 'process',
  NETWORK = 'network',
  RESOURCE = 'resource',
  
  // Internal sensors
  STATE = 'state',
  MEMORY = 'memory',
  PERFORMANCE = 'performance',
  
  // Communication sensors
  MESSAGE = 'message',
  EVENT = 'event',
  SIGNAL = 'signal',
  
  // Abstract sensors
  PATTERN = 'pattern',
  ANOMALY = 'anomaly',
  OPPORTUNITY = 'opportunity'
}

// Sensor configuration
export interface SensorConfig {
  id: string;
  type: SensorType;
  name: string;
  description: string;
  
  // Sensitivity settings
  sensitivity: SensorSensitivity;
  
  // Sampling configuration
  sampling: SamplingConfig;
  
  // Processing pipeline
  processors?: SensorProcessor[];
  
  // Filtering
  filters?: SensorFilter[];
  
  // Calibration
  calibration?: CalibrationConfig;
}

export interface SensorSensitivity {
  threshold: number;      // Minimum change to trigger
  range: {               // Operating range
    min: number;
    max: number;
  };
  resolution: number;     // Measurement precision
  noise: number;         // Expected noise level
}

export interface SamplingConfig {
  mode: 'continuous' | 'periodic' | 'triggered' | 'adaptive';
  frequency?: number;     // Hz for periodic
  trigger?: TriggerCondition;
  adaptive?: AdaptiveConfig;
}

export interface TriggerCondition {
  type: 'threshold' | 'change' | 'event' | 'time';
  value: any;
  compare?: (current: any, trigger: any) => boolean;
}

export interface AdaptiveConfig {
  minFrequency: number;
  maxFrequency: number;
  algorithm: 'activity' | 'importance' | 'resource';
}

// Sensor data processing
export interface SensorProcessor {
  name: string;
  process: (reading: SensorReading) => SensorReading;
}

export interface SensorFilter {
  name: string;
  type: 'lowpass' | 'highpass' | 'bandpass' | 'kalman' | 'custom';
  parameters: any;
  filter: (reading: SensorReading) => SensorReading | null;
}

export interface CalibrationConfig {
  method: 'baseline' | 'reference' | 'adaptive';
  parameters: any;
  interval?: number;
  autoCalibrate: boolean;
}

// Specific sensor readings
export interface FileSystemReading extends SensorReading<FileSystemData> {
  value: FileSystemData;
}

export interface FileSystemData {
  path: string;
  event: 'create' | 'modify' | 'delete' | 'move';
  stats?: FileStats;
  content?: string;
  delta?: any;
}

export interface FileStats {
  size: number;
  modified: number;
  accessed: number;
  permissions: string;
}

export interface ProcessReading extends SensorReading<ProcessData> {
  value: ProcessData;
}

export interface ProcessData {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  threads: number;
  status: 'running' | 'sleeping' | 'stopped' | 'zombie';
}

export interface NetworkReading extends SensorReading<NetworkData> {
  value: NetworkData;
}

export interface NetworkData {
  interface: string;
  bytesIn: number;
  bytesOut: number;
  packetsIn: number;
  packetsOut: number;
  errors: number;
  latency: number;
}

export interface ResourceReading extends SensorReading<ResourceData> {
  value: ResourceData;
}

export interface ResourceData {
  cpu: {
    usage: number;
    cores: number;
    temperature?: number;
  };
  memory: {
    used: number;
    total: number;
    available: number;
  };
  disk: {
    used: number;
    total: number;
    available: number;
    io: {
      read: number;
      write: number;
    };
  };
}

export interface MessageReading extends SensorReading<MessageData> {
  value: MessageData;
}

export interface MessageData {
  from: string;
  to: string;
  protocol: string;
  type: string;
  content: any;
  metadata: Record<string, any>;
}

export interface PatternReading extends SensorReading<PatternData> {
  value: PatternData;
}

export interface PatternData {
  type: string;
  confidence: number;
  instances: any[];
  frequency: number;
  significance: number;
}

// Sensor aggregation
export interface SensorArray {
  sensors: Map<string, ISensor>;
  
  add(sensor: ISensor): void;
  remove(sensorId: string): void;
  get(sensorId: string): ISensor | undefined;
  
  senseAll(): Promise<SensorReading[]>;
  senseByType(type: SensorType): Promise<SensorReading[]>;
  
  subscribe(handler: (readings: SensorReading[]) => void): () => void;
}

// Sensor fusion
export interface SensorFusion {
  id: string;
  inputs: string[]; // Sensor IDs
  algorithm: FusionAlgorithm;
  
  fuse(readings: Map<string, SensorReading>): SensorReading;
}

export interface FusionAlgorithm {
  name: string;
  combine: (readings: SensorReading[]) => any;
  confidence: (readings: SensorReading[]) => number;
}

// Base sensor interface
export interface ISensor<T = any> {
  id: string;
  type: SensorType;
  config: SensorConfig;
  
  // Core operations
  sense(): Promise<SensorReading<T>>;
  start(): Promise<void>;
  stop(): Promise<void>;
  
  // Configuration
  configure(config: Partial<SensorConfig>): void;
  calibrate(params?: any): Promise<void>;
  
  // Subscription
  subscribe(handler: (reading: SensorReading<T>) => void): () => void;
  
  // Health & diagnostics
  getHealth(): SensorHealth;
  getDiagnostics(): SensorDiagnostics;
}

export interface SensorHealth {
  status: 'healthy' | 'degraded' | 'failed';
  lastReading: number;
  errorRate: number;
  reliability: number;
}

export interface SensorDiagnostics {
  readings: number;
  errors: number;
  avgLatency: number;
  driftRate: number;
  calibrationAge: number;
}

// Sensor events
export interface SensorEvent {
  sensorId: string;
  type: 'reading' | 'error' | 'calibration' | 'threshold' | 'anomaly';
  timestamp: number;
  data: any;
}

// Context-aware sensing
export interface ContextualSensor extends ISensor {
  setContext(context: CellContext): void;
  getRelevance(context: CellContext): number;
  adaptToContext(context: CellContext): void;
}

// Predictive sensing
export interface PredictiveSensor extends ISensor {
  predict(horizon: number): Promise<SensorReading[]>;
  getConfidence(): number;
  updateModel(actual: SensorReading): void;
}