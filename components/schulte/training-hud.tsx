'use client';

import { Target, AlertCircle, Clock, Timer } from 'lucide-react';
import type { TimingMode, TrainingStatus } from '@/lib/schulte-types';

interface TrainingHUDProps {
  status: TrainingStatus;
  currentTarget: number;
  orderedContent: string[];
  errorCount: number;
  elapsedTime: number;
  remainingTime: number;
  timingMode: TimingMode;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function TrainingHUD({
  status,
  currentTarget,
  orderedContent,
  errorCount,
  elapsedTime,
  remainingTime,
  timingMode,
}: TrainingHUDProps) {
  const nextValue = orderedContent[currentTarget] || '—';
  const isRunning = status === 'running';
  const isUrgent = timingMode === 'countdown' && remainingTime <= 10 && isRunning;

  return (
    <div className="flex items-center justify-center gap-6 sm:gap-10 py-4">
      {/* Timer */}
      <div className="flex items-center gap-2">
        {timingMode === 'countdown' ? (
          <Timer className={`w-4 h-4 ${isUrgent ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`} />
        ) : (
          <Clock className="w-4 h-4 text-muted-foreground" />
        )}
        <span
          className={`font-mono text-xl sm:text-2xl font-medium tabular-nums ${
            isUrgent ? 'text-destructive' : 'text-foreground'
          }`}
        >
          {formatTime(timingMode === 'countdown' ? remainingTime : elapsedTime)}
        </span>
      </div>

      {/* Next Target */}
      <div className="flex items-center gap-2">
        <Target className="w-4 h-4 text-primary" />
        <span className="text-2xl sm:text-3xl font-mono font-bold text-primary">
          {nextValue}
        </span>
      </div>

      {/* Error Count */}
      <div className="flex items-center gap-2">
        <AlertCircle className={`w-4 h-4 ${errorCount > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
        <span
          className={`font-mono text-xl sm:text-2xl font-medium ${
            errorCount > 0 ? 'text-destructive' : 'text-muted-foreground'
          }`}
        >
          {errorCount}
        </span>
      </div>
    </div>
  );
}
