'use client';

import { cn } from '@/lib/utils';
import type { CellState } from '@/lib/schulte-types';

interface SchulteGridProps {
  cells: CellState[];
  gridSize: number;
  onCellClick: (index: number) => void;
  disabled?: boolean;
  masked?: boolean;
}

export function SchulteGrid({
  cells,
  gridSize,
  onCellClick,
  disabled,
  masked,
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
            'aspect-square relative flex items-center justify-center font-mono font-semibold rounded-md transition-all duration-150 select-none overflow-hidden',
            'border border-border hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/50',
            gridSize <= 4 ? 'text-2xl sm:text-3xl' : gridSize <= 6 ? 'text-lg sm:text-xl' : 'text-sm sm:text-base',
            {
              'bg-secondary text-secondary-foreground hover:bg-secondary/80': !cell.isCorrect && !cell.isMarked && !cell.isError,
              'bg-primary text-primary-foreground scale-95': cell.isMarked && !cell.isCorrect,
              'bg-primary/20 text-primary border-primary/30': cell.isCorrect,
              'bg-destructive/20 text-destructive border-destructive animate-shake': cell.isError,
              'cursor-not-allowed opacity-50': disabled || cell.isCorrect,
              'hover:border-border': masked,
            }
          )}
          style={{
            minWidth: `${cellSize}px`,
            minHeight: `${cellSize}px`,
          }}
        >
          <span className={cn('transition-all duration-200', masked && 'blur-md opacity-20 scale-95')}>
            {cell.value}
          </span>
          {masked && (
            <span className="absolute inset-0 flex items-center justify-center bg-background/65 text-foreground/85 text-lg sm:text-xl font-bold tracking-[0.2em]">
              •••
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
