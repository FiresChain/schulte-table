'use client';

import { cn } from '@/lib/utils';
import type { CellState } from '@/lib/schulte-types';

interface SchulteGridProps {
  cells: CellState[];
  gridSize: number;
  onCellClick: (index: number) => void;
  disabled?: boolean;
}

export function SchulteGrid({
  cells,
  gridSize,
  onCellClick,
  disabled,
}: SchulteGridProps) {
  const cellSize = Math.min(80, Math.floor(480 / gridSize));

  return (
    <div
      className="grid gap-1 sm:gap-2"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        maxWidth: `${gridSize * (cellSize + 8)}px`,
      }}
    >
      {cells.map((cell, index) => (
        <button
          key={`${cell.value}-${index}`}
          onClick={() => onCellClick(index)}
          disabled={disabled || cell.isCorrect}
          className={cn(
            'aspect-square flex items-center justify-center font-mono font-semibold rounded-md transition-all duration-150 select-none',
            'border border-border hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/50',
            gridSize <= 4 ? 'text-2xl sm:text-3xl' : gridSize <= 6 ? 'text-lg sm:text-xl' : 'text-sm sm:text-base',
            {
              'bg-secondary text-secondary-foreground hover:bg-secondary/80': !cell.isCorrect && !cell.isMarked && !cell.isError,
              'bg-primary text-primary-foreground scale-95': cell.isMarked && !cell.isCorrect,
              'bg-primary/20 text-primary border-primary/30': cell.isCorrect,
              'bg-destructive/20 text-destructive border-destructive animate-shake': cell.isError,
              'cursor-not-allowed opacity-50': disabled || cell.isCorrect,
            }
          )}
          style={{
            minWidth: `${cellSize}px`,
            minHeight: `${cellSize}px`,
          }}
        >
          {cell.value}
        </button>
      ))}
    </div>
  );
}
