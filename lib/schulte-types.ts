export type ContentMode = 'numbers' | 'uppercase' | 'lowercase' | 'custom';
export type TimingMode = 'countup' | 'countdown';
export type MarkingMode = 'persistent' | 'latest' | 'none';

export interface TrainingConfig {
  contentMode: ContentMode;
  gridSize: number;
  timingMode: TimingMode;
  countdownDuration: number;
  markingMode: MarkingMode;
  allowMemory: boolean;
  customContent: string[];
}

export interface TrainingResult {
  id: string;
  timestamp: number;
  dateBucket: string;
  configLabel: string;
  contentMode: ContentMode;
  gridSize: number;
  timingMode: TimingMode;
  countdownDuration: number;
  elapsedTime: number;
  errorCount: number;
  isTimeout: boolean;
  isSuccess: boolean;
}

export interface BestRecord {
  configLabel: string;
  elapsedTime: number;
  errorCount: number;
  timestamp: number;
}

export interface CustomPreset {
  id: string;
  name: string;
  content: string[];
}

export interface DailyStats {
  date: string;
  count: number;
  best: number;
  worst: number;
  average: number;
  successCount: number;
  timeoutCount: number;
}

export type TrainingStatus = 'idle' | 'memorizing' | 'running' | 'completed' | 'timeout';

export interface CellState {
  value: string;
  index: number;
  isCorrect: boolean;
  isMarked: boolean;
  isError: boolean;
}
