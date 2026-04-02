'use client';

import { Trophy, Clock, AlertCircle, XCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCopy, type Language } from '@/lib/translations';

interface ResultBannerProps {
  isSuccess: boolean;
  isTimeout: boolean;
  elapsedTime: number;
  errorCount: number;
  isNewRecord: boolean;
  onRestart: () => void;
  onReset: () => void;
  locale: Language;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function ResultBanner({
  isSuccess,
  isTimeout,
  elapsedTime,
  errorCount,
  isNewRecord,
  onRestart,
  onReset,
  locale,
}: ResultBannerProps) {
  const t = getCopy(locale);

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-8 animate-in fade-in-0 zoom-in-95 duration-300">
      <div
        className={`w-20 h-20 rounded-full flex items-center justify-center ${
          isSuccess ? 'bg-primary/20' : 'bg-destructive/20'
        }`}
      >
        {isSuccess ? (
          <Trophy className="w-10 h-10 text-primary" />
        ) : (
          <XCircle className="w-10 h-10 text-destructive" />
        )}
      </div>

      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
          {isSuccess ? t.result.completed : t.result.timeUp}
        </h2>
        {isNewRecord && (
          <p className="text-primary font-medium mt-1 animate-pulse">
            {t.result.newRecord}
          </p>
        )}
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-muted-foreground" />
          <span className="font-mono text-xl font-medium">
            {formatTime(elapsedTime)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AlertCircle
            className={`w-5 h-5 ${
              errorCount > 0 ? 'text-destructive' : 'text-muted-foreground'
            }`}
          />
          <span
            className={`font-mono text-xl font-medium ${
              errorCount > 0 ? 'text-destructive' : 'text-muted-foreground'
            }`}
          >
            {errorCount}{' '}
            {errorCount === 1 ? t.result.errorSingular : t.result.errorPlural}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-4">
        <Button onClick={onRestart} size="lg" className="gap-2">
          <RotateCcw className="w-4 h-4" />
          {t.result.tryAgain}
        </Button>
        <Button onClick={onReset} variant="outline" size="lg">
          {t.result.exit}
        </Button>
      </div>
    </div>
  );
}
