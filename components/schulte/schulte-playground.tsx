'use client';

import { useEffect, useCallback } from 'react';
import { Play, Square, RotateCcw, Settings, History, BarChart3, X, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SchulteGrid } from './schulte-grid';
import { TrainingHUD } from './training-hud';
import { ResultBanner } from './result-banner';
import { useSchulteTraining } from '@/hooks/use-schulte-training';
import { cn } from '@/lib/utils';
import type { TrainingConfig, BestRecord } from '@/lib/schulte-types';

interface SchultePlaygroundProps {
  config: TrainingConfig;
  currentBest: BestRecord | null;
  onSaveResult: (result: {
    contentMode: TrainingConfig['contentMode'];
    gridSize: number;
    timingMode: TrainingConfig['timingMode'];
    countdownDuration: number;
    elapsedTime: number;
    errorCount: number;
    isTimeout: boolean;
    isSuccess: boolean;
  }) => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onOpenPlan: () => void;
  configLabel: string;
  totalRuns: number;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function SchultePlayground({
  config,
  currentBest,
  onSaveResult,
  onOpenSettings,
  onOpenHistory,
  onOpenPlan,
  configLabel,
  totalRuns,
}: SchultePlaygroundProps) {
  const {
    cells,
    status,
    currentTarget,
    errorCount,
    elapsedTime,
    remainingTime,
    orderedContent,
    isNewRecord,
    startTraining,
    handleCellClick,
    stopTraining,
    resetBoard,
    setNewRecord,
  } = useSchulteTraining(config);

  const isTraining = status === 'running';
  const isCompleted = status === 'completed' || status === 'timeout';

  // Save result when training ends
  useEffect(() => {
    if (status === 'completed' || status === 'timeout') {
      const isSuccess = status === 'completed';
      const isTimeout = status === 'timeout';

      // Check if it's a new record
      if (isSuccess && currentBest) {
        setNewRecord(elapsedTime < currentBest.elapsedTime);
      } else if (isSuccess && !currentBest) {
        setNewRecord(true);
      }

      onSaveResult({
        contentMode: config.contentMode,
        gridSize: config.gridSize,
        timingMode: config.timingMode,
        countdownDuration: config.countdownDuration,
        elapsedTime,
        errorCount,
        isTimeout,
        isSuccess,
      });
    }
  }, [status, elapsedTime, errorCount, config, onSaveResult, currentBest, setNewRecord]);

  const handleRestart = useCallback(() => {
    startTraining();
  }, [startTraining]);

  // Check if custom content is valid
  const isCustomValid = 
    config.contentMode !== 'custom' ||
    (config.customContent.length === config.gridSize * config.gridSize &&
      new Set(config.customContent).size === config.customContent.length);

  return (
    <div
      className={cn(
        'relative flex flex-col items-center min-h-[calc(100vh-2rem)] transition-all duration-500',
        isTraining && 'bg-background'
      )}
    >
      {/* Floating Controls - Hidden during training */}
      <div
        className={cn(
          'fixed top-4 right-4 z-50 flex items-center gap-2 transition-all duration-300',
          isTraining ? 'opacity-0 pointer-events-none translate-y-[-20px]' : 'opacity-100'
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenSettings}
          className="bg-card/80 backdrop-blur-sm border border-border"
        >
          <Settings className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenHistory}
          className="bg-card/80 backdrop-blur-sm border border-border"
        >
          <History className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenPlan}
          className="bg-card/80 backdrop-blur-sm border border-border"
        >
          <BarChart3 className="w-5 h-5" />
        </Button>
      </div>

      {/* Status Bar - Hidden during training */}
      <div
        className={cn(
          'w-full max-w-2xl px-4 pt-8 pb-4 transition-all duration-300',
          isTraining ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'
        )}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="font-mono text-xs bg-secondary px-2 py-1 rounded">
              {configLabel}
            </span>
            <span>{totalRuns} runs</span>
          </div>
          {currentBest && (
            <div className="flex items-center gap-2 text-primary">
              <Trophy className="w-4 h-4" />
              <span className="font-mono">{formatTime(currentBest.elapsedTime)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 w-full">
        {/* Idle State - Start Button */}
        {status === 'idle' && cells.length === 0 && (
          <div className="flex flex-col items-center gap-8 animate-in fade-in-0 duration-500">
            <div className="text-center">
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-2">
                Schulte Table
              </h1>
              <p className="text-muted-foreground">
                Train your peripheral vision and attention
              </p>
            </div>

            {/* Grid Preview */}
            <div
              className="grid gap-2 opacity-30"
              style={{
                gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))`,
                maxWidth: `${config.gridSize * 60}px`,
              }}
            >
              {Array.from({ length: config.gridSize * config.gridSize }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square bg-secondary rounded-md"
                  style={{ width: '50px', height: '50px' }}
                />
              ))}
            </div>

            <Button
              size="lg"
              onClick={startTraining}
              disabled={!isCustomValid}
              className="gap-2 text-lg px-8 py-6"
            >
              <Play className="w-5 h-5" />
              Start Training
            </Button>

            {!isCustomValid && (
              <p className="text-sm text-destructive">
                Please configure valid custom content ({config.gridSize * config.gridSize} unique items required)
              </p>
            )}
          </div>
        )}

        {/* Training State */}
        {isTraining && (
          <div className="flex flex-col items-center gap-4 animate-in fade-in-0 duration-300">
            <TrainingHUD
              status={status}
              currentTarget={currentTarget}
              orderedContent={orderedContent}
              errorCount={errorCount}
              elapsedTime={elapsedTime}
              remainingTime={remainingTime}
              timingMode={config.timingMode}
            />

            <SchulteGrid
              cells={cells}
              gridSize={config.gridSize}
              onCellClick={handleCellClick}
              disabled={!isTraining}
            />

            {/* Minimal Stop Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={stopTraining}
              className="mt-4 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4 mr-1" />
              Stop
            </Button>
          </div>
        )}

        {/* Completed/Timeout State */}
        {isCompleted && (
          <ResultBanner
            isSuccess={status === 'completed'}
            isTimeout={status === 'timeout'}
            elapsedTime={elapsedTime}
            errorCount={errorCount}
            isNewRecord={isNewRecord}
            onRestart={handleRestart}
            onReset={resetBoard}
          />
        )}
      </div>

      {/* Progress Indicator - Only visible during training */}
      {isTraining && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            {currentTarget}/{orderedContent.length}
          </span>
          <div className="w-32 h-1 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-150"
              style={{ width: `${(currentTarget / orderedContent.length) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
