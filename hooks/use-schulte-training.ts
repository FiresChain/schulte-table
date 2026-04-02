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

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Update remaining time when config changes
  useEffect(() => {
    if (status === 'idle') {
      setRemainingTime(config.countdownDuration);
    }
  }, [config.countdownDuration, status]);

  const startTraining = useCallback(() => {
    const content = generateContent(config);
    const shuffled = shuffleArray(content);
    
    setOrderedContent(content);
    setCells(
      shuffled.map((value, index) => ({
        value,
        index,
        isCorrect: false,
        isMarked: false,
        isError: false,
      }))
    );
    setCurrentTarget(0);
    setErrorCount(0);
    setElapsedTime(0);
    setRemainingTime(config.countdownDuration);
    setStatus('running');
    setIsNewRecord(false);
    startTimeRef.current = Date.now();

    // Start timer
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedTime(elapsed);

      if (config.timingMode === 'countdown') {
        const remaining = Math.max(0, config.countdownDuration - elapsed);
        setRemainingTime(remaining);
        if (remaining === 0) {
          setStatus('timeout');
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
        }
      }
    }, 100);
  }, [config]);

  const handleCellClick = useCallback(
    (cellIndex: number) => {
      if (status !== 'running') return;

      const cell = cells[cellIndex];
      const expectedValue = orderedContent[currentTarget];

      if (cell.value === expectedValue) {
        // Correct click
        setCells((prev) =>
          prev.map((c, i) => {
            if (i === cellIndex) {
              return { ...c, isCorrect: true, isMarked: true };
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
          const finalTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
          setElapsedTime(finalTime);
          setStatus('completed');
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
        }
      } else {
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
    [status, cells, orderedContent, currentTarget, config.markingMode]
  );

  const stopTraining = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setStatus('idle');
  }, []);

  const resetBoard = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setCells([]);
    setStatus('idle');
    setCurrentTarget(0);
    setErrorCount(0);
    setElapsedTime(0);
    setRemainingTime(config.countdownDuration);
    setIsNewRecord(false);
  }, [config.countdownDuration]);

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
