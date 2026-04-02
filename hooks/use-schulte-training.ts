'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { TrainingConfig, CellState, TrainingStatus } from '@/lib/schulte-types';

function generateContent(config: TrainingConfig): string[] {
  const totalCells = config.gridSize * config.gridSize;
  let content: string[] = [];

  switch (config.contentMode) {
    case 'numbers':
      content = Array.from({ length: totalCells }, (_, i) => String(i + 1));
      break;
    case 'uppercase':
      content = Array.from({ length: Math.min(totalCells, 26) }, (_, i) =>
        String.fromCharCode(65 + i)
      );
      break;
    case 'lowercase':
      content = Array.from({ length: Math.min(totalCells, 26) }, (_, i) =>
        String.fromCharCode(97 + i)
      );
      break;
    case 'custom':
      content = [...config.customContent];
      break;
  }

  return content;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function buildBoard(config: TrainingConfig): { content: string[]; cells: CellState[] } {
  const content = generateContent(config);
  const shuffled = shuffleArray(content);

  return {
    content,
    cells: shuffled.map((value, index) => ({
      value,
      index,
      isCorrect: false,
      isMarked: false,
      isError: false,
    })),
  };
}

export function useSchulteTraining(config: TrainingConfig) {
  const [cells, setCells] = useState<CellState[]>([]);
  const [status, setStatus] = useState<TrainingStatus>('idle');
  const [currentTarget, setCurrentTarget] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [remainingTime, setRemainingTime] = useState(config.countdownDuration);
  const [orderedContent, setOrderedContent] = useState<string[]>([]);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    startTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedTime(elapsed);

      if (config.timingMode === 'countdown') {
        const remaining = Math.max(0, config.countdownDuration - elapsed);
        setRemainingTime(remaining);
        if (remaining === 0) {
          setStatus('timeout');
          clearTimer();
        }
      }
    }, 100);
  }, [clearTimer, config.countdownDuration, config.timingMode]);

  const isPlayable = useCallback(() => {
    if (config.contentMode !== 'custom') return true;
    const totalCells = config.gridSize * config.gridSize;
    return (
      config.customContent.length === totalCells &&
      new Set(config.customContent).size === totalCells
    );
  }, [config.contentMode, config.customContent, config.gridSize]);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  // Update remaining time when config changes
  useEffect(() => {
    if (status === 'idle') {
      setRemainingTime(config.countdownDuration);
    }
  }, [config.countdownDuration, status]);

  useEffect(() => {
    if (status !== 'idle') return;

    const preview = buildBoard(config);
    setOrderedContent(preview.content);
    setCells(preview.cells);
    setCurrentTarget(0);
    setErrorCount(0);
    setElapsedTime(0);
    setIsNewRecord(false);
  }, [
    config.allowMemory,
    config.contentMode,
    config.countdownDuration,
    config.customContent,
    config.gridSize,
    config.markingMode,
    config.timingMode,
    status,
  ]);

  const startTraining = useCallback(() => {
    const nextBoard = status === 'idle' && cells.length > 0
      ? {
          content: orderedContent,
          cells: cells.map((cell) => ({
            ...cell,
            isCorrect: false,
            isMarked: false,
            isError: false,
          })),
        }
      : buildBoard(config);

    setOrderedContent(nextBoard.content);
    setCells(nextBoard.cells);
    setCurrentTarget(0);
    setErrorCount(0);
    setElapsedTime(0);
    setRemainingTime(config.countdownDuration);
    setStatus(config.allowMemory ? 'memorizing' : 'running');
    setIsNewRecord(false);
    clearTimer();
    startTimeRef.current = 0;

    if (!config.allowMemory) {
      startTimer();
    }
  }, [cells, clearTimer, config, orderedContent, startTimer, status]);

  const handleCellClick = useCallback(
    (cellIndex: number) => {
      if (!isPlayable()) return;

      if (status === 'idle') {
        if (!config.allowMemory) {
          setStatus('running');
          startTimer();
          return;
        }
      } else if (status !== 'running' && status !== 'memorizing') {
        return;
      }

      const cell = cells[cellIndex];
      const expectedValue = orderedContent[currentTarget];
      const shouldStartTimer =
        (status === 'memorizing' || (status === 'idle' && config.allowMemory)) &&
        currentTarget === 0;

      if (cell.value === expectedValue) {
        if (shouldStartTimer) {
          startTimer();
          setStatus('running');
        }

        // Correct click
        setCells((prev) =>
          prev.map((c, i) => {
            if (i === cellIndex) {
              return {
                ...c,
                isCorrect: true,
                isMarked: config.markingMode !== 'none',
              };
            }
            if (config.markingMode === 'latest') {
              return { ...c, isMarked: false };
            }
            return c;
          })
        );

        const nextTarget = currentTarget + 1;
        setCurrentTarget(nextTarget);

        // Check if completed
        if (nextTarget >= orderedContent.length) {
          const finalTime = startTimeRef.current
            ? Math.floor((Date.now() - startTimeRef.current) / 1000)
            : 0;
          setElapsedTime(finalTime);
          setStatus('completed');
          clearTimer();
        }
      } else if (status === 'running') {
        // Wrong click
        setErrorCount((prev) => prev + 1);
        setCells((prev) =>
          prev.map((c, i) =>
            i === cellIndex ? { ...c, isError: true } : c
          )
        );
        // Clear error state after animation
        setTimeout(() => {
          setCells((prev) =>
            prev.map((c, i) =>
              i === cellIndex ? { ...c, isError: false } : c
            )
          );
        }, 300);
      }
    },
    [
      status,
      cells,
      orderedContent,
      currentTarget,
      config.allowMemory,
      config.markingMode,
      startTimer,
      clearTimer,
      isPlayable,
    ]
  );

  const stopTraining = useCallback(() => {
    const preview = buildBoard(config);
    clearTimer();
    setCells(preview.cells);
    setStatus('idle');
    setCurrentTarget(0);
    setErrorCount(0);
    setElapsedTime(0);
    setRemainingTime(config.countdownDuration);
    setOrderedContent(preview.content);
    setIsNewRecord(false);
    startTimeRef.current = 0;
  }, [clearTimer, config.countdownDuration]);

  const resetBoard = useCallback(() => {
    const preview = buildBoard(config);
    clearTimer();
    setCells(preview.cells);
    setStatus('idle');
    setCurrentTarget(0);
    setErrorCount(0);
    setElapsedTime(0);
    setRemainingTime(config.countdownDuration);
    setOrderedContent(preview.content);
    setIsNewRecord(false);
    startTimeRef.current = 0;
  }, [clearTimer, config]);

  const setNewRecord = useCallback((value: boolean) => {
    setIsNewRecord(value);
  }, []);

  return {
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
  };
}
