import { EventEmitter } from 'events';
import {
  ISensor,
  SensorConfig,
  SensorType,
  SensorHealth,
  SensorDiagnostics,
  SensorProcessor,
  SensorFilter,
  SamplingConfig,
  CalibrationConfig
} from './sensor-types';
import { SensorReading } from '../core/cell-types';

/**
 * Base Sensor Implementation
 * Provides common functionality for all sensor types
 */
export abstract class BaseSensor<T = any> extends EventEmitter implements ISensor<T> {
  public readonly id: string;
  public readonly type: SensorType;
  protected config: SensorConfig;
  
  private isActive: boolean = false;
  private subscribers: Set<(reading: SensorReading<T>) => void> = new Set();
  private samplingTimer?: NodeJS.Timer;
  
  // Health tracking
  private totalReadings: number = 0;
  private errorCount: number = 0;
  private lastReadingTime: number = 0;
  private readingLatencies: number[] = [];
  private calibrationTime: number = Date.now();
  
  // Processing pipeline
  private processors: SensorProcessor[] = [];
  private filters: SensorFilter[] = [];
  
  // Calibration
  private calibrationData: any = {};
  private baseline: T | null = null;

  constructor(config: SensorConfig) {
    super();
    this.id = config.id;
    this.type = config.type;
    this.config = config;
    
    if (config.processors) {
      this.processors = [...config.processors];
    }
    
    if (config.filters) {
      this.filters = [...config.filters];
    }
  }

  /**
   * Core sensing method - must be implemented by subclasses
   */
  protected abstract doSense(): Promise<T>;

  /**
   * Public sensing method with processing pipeline
   */
  async sense(): Promise<SensorReading<T>> {
    const startTime = Date.now();
    
    try {
      // Get raw sensor value
      const rawValue = await this.doSense();
      
      // Create initial reading
      let reading: SensorReading<T> = {
        sensorId: this.id,
        timestamp: Date.now(),
        value: this.applyCalibration(rawValue),
        confidence: this.calculateConfidence(rawValue),
        metadata: {
          raw: rawValue,
          processingTime: Date.now() - startTime
        }
      };
      
      // Apply processors
      for (const processor of this.processors) {
        reading = processor.process(reading) as SensorReading<T>;
      }
      
      // Apply filters
      for (const filter of this.filters) {
        const filtered = filter.filter(reading);
        if (!filtered) {
          // Reading filtered out
          return reading;
        }
        reading = filtered as SensorReading<T>;
      }
      
      // Update health metrics
      this.updateHealthMetrics(Date.now() - startTime);
      
      // Notify subscribers
      this.notifySubscribers(reading);
      
      // Emit event
      this.emit('reading', reading);
      
      return reading;
      
    } catch (error) {
      this.handleSensorError(error);
      throw error;
    }
  }

  /**
   * Start continuous sensing
   */
  async start(): Promise<void> {
    if (this.isActive) {
      return;
    }
    
    this.isActive = true;
    this.emit('started', { sensorId: this.id });
    
    // Setup sampling based on config
    if (this.config.sampling.mode === 'periodic' && this.config.sampling.frequency) {
      const interval = 1000 / this.config.sampling.frequency;
      this.samplingTimer = setInterval(() => {
        this.sense().catch(error => this.handleSensorError(error));
      }, interval);
    } else if (this.config.sampling.mode === 'continuous') {
      this.continuousSensing();
    }
    // Triggered and adaptive modes handled by subclasses
  }

  /**
   * Stop sensing
   */
  async stop(): Promise<void> {
    if (!this.isActive) {
      return;
    }
    
    this.isActive = false;
    
    if (this.samplingTimer) {
      clearInterval(this.samplingTimer);
      this.samplingTimer = undefined;
    }
    
    this.emit('stopped', { sensorId: this.id });
  }

  /**
   * Configure sensor
   */
  configure(config: Partial<SensorConfig>): void {
    this.config = { ...this.config, ...config };
    
    // Update processors and filters if provided
    if (config.processors) {
      this.processors = [...config.processors];
    }
    
    if (config.filters) {
      this.filters = [...config.filters];
    }
    
    this.emit('configured', { config });
  }

  /**
   * Calibrate sensor
   */
  async calibrate(params?: any): Promise<void> {
    this.emit('calibrating', { params });
    
    try {
      // Get baseline reading
      const baselineReading = await this.doSense();
      this.baseline = baselineReading;
      
      // Perform calibration based on method
      if (this.config.calibration) {
        await this.performCalibration(this.config.calibration, params);
      }
      
      this.calibrationTime = Date.now();
      this.emit('calibrated', { 
        baseline: this.baseline,
        calibrationData: this.calibrationData 
      });
      
    } catch (error) {
      this.emit('calibrationError', { error });
      throw error;
    }
  }

  /**
   * Subscribe to sensor readings
   */
  subscribe(handler: (reading: SensorReading<T>) => void): () => void {
    this.subscribers.add(handler);
    
    return () => {
      this.subscribers.delete(handler);
    };
  }

  /**
   * Get sensor health
   */
  getHealth(): SensorHealth {
    const now = Date.now();
    const timeSinceLastReading = this.lastReadingTime ? now - this.lastReadingTime : Infinity;
    
    let status: 'healthy' | 'degraded' | 'failed' = 'healthy';
    if (timeSinceLastReading > 60000) { // No reading for 1 minute
      status = 'failed';
    } else if (this.errorCount / Math.max(this.totalReadings, 1) > 0.1) { // >10% error rate
      status = 'degraded';
    }
    
    return {
      status,
      lastReading: this.lastReadingTime,
      errorRate: this.errorCount / Math.max(this.totalReadings, 1),
      reliability: this.calculateReliability()
    };
  }

  /**
   * Get sensor diagnostics
   */
  getDiagnostics(): SensorDiagnostics {
    const avgLatency = this.readingLatencies.length > 0
      ? this.readingLatencies.reduce((sum, lat) => sum + lat, 0) / this.readingLatencies.length
      : 0;
    
    return {
      readings: this.totalReadings,
      errors: this.errorCount,
      avgLatency,
      driftRate: this.calculateDriftRate(),
      calibrationAge: Date.now() - this.calibrationTime
    };
  }

  /**
   * Protected helper methods
   */
  protected applyCalibration(value: T): T {
    // Default implementation - override in subclasses
    return value;
  }

  protected calculateConfidence(value: T): number {
    // Default implementation based on health
    const health = this.getHealth();
    return health.reliability;
  }

  protected async performCalibration(config: CalibrationConfig, params?: any): Promise<void> {
    // Default implementation - override in subclasses
    this.calibrationData = params || {};
  }

  private continuousSensing(): void {
    if (!this.isActive) return;
    
    this.sense()
      .then(() => {
        if (this.isActive) {
          setImmediate(() => this.continuousSensing());
        }
      })
      .catch(error => this.handleSensorError(error));
  }

  private notifySubscribers(reading: SensorReading<T>): void {
    for (const subscriber of this.subscribers) {
      try {
        subscriber(reading);
      } catch (error) {
        this.emit('subscriberError', { error, subscriber });
      }
    }
  }

  private updateHealthMetrics(latency: number): void {
    this.totalReadings++;
    this.lastReadingTime = Date.now();
    this.readingLatencies.push(latency);
    
    // Keep only last 100 latencies
    if (this.readingLatencies.length > 100) {
      this.readingLatencies = this.readingLatencies.slice(-100);
    }
  }

  private handleSensorError(error: any): void {
    this.errorCount++;
    this.emit('error', {
      sensorId: this.id,
      error,
      timestamp: Date.now()
    });
  }

  private calculateReliability(): number {
    if (this.totalReadings === 0) return 0;
    
    const successRate = 1 - (this.errorCount / this.totalReadings);
    const recency = Math.exp(-(Date.now() - this.lastReadingTime) / 3600000); // Decay over 1 hour
    const calibrationFreshness = Math.exp(-(Date.now() - this.calibrationTime) / 86400000); // Decay over 1 day
    
    return successRate * 0.5 + recency * 0.3 + calibrationFreshness * 0.2;
  }

  private calculateDriftRate(): number {
    // Placeholder - implement based on historical readings
    return 0;
  }
}