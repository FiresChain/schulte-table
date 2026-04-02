'use client';

import { useMemo } from 'react';
import { Clock, AlertCircle, CheckCircle, XCircle, Trophy, Activity, Calendar, Timer } from 'lucide-react';
import { getCopy, type Language } from '@/lib/translations';
import type { TrainingResult } from '@/lib/schulte-types';

interface HistoryPanelProps {
  history: TrainingResult[];
  locale: Language;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(timestamp: number, locale: Language): string {
  return new Date(timestamp).toLocaleString(locale === 'zh-CN' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryPanel({ history, locale }: HistoryPanelProps) {
  const t = getCopy(locale);
  const stats = useMemo(() => {
    if (history.length === 0) return null;

    const successRuns = history.filter((r) => r.isSuccess && !r.isTimeout);
    const timeoutRuns = history.filter((r) => r.isTimeout);
    const activeDays = new Set(history.map((r) => r.dateBucket)).size;

    const best = successRuns.length > 0
      ? Math.min(...successRuns.map((r) => r.elapsedTime))
      : null;

    const average = successRuns.length > 0
      ? Math.round(successRuns.reduce((sum, r) => sum + r.elapsedTime, 0) / successRuns.length)
      : null;

    return {
      total: history.length,
      successCount: successRuns.length,
      timeoutCount: timeoutRuns.length,
      activeDays,
      best,
      average,
    };
  }, [history]);

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Activity className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">{t.history.emptyTitle}</p>
        <p className="text-sm mt-1">{t.history.emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Trophy className="w-4 h-4" />
              <span>{t.history.best}</span>
            </div>
            <p className="text-2xl font-mono font-bold text-primary">
              {stats.best !== null ? formatTime(stats.best) : '—'}
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Timer className="w-4 h-4" />
              <span>{t.history.average}</span>
            </div>
            <p className="text-2xl font-mono font-bold">
              {stats.average !== null ? formatTime(stats.average) : '—'}
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Calendar className="w-4 h-4" />
              <span>{t.history.activeDays}</span>
            </div>
            <p className="text-2xl font-mono font-bold">{stats.activeDays}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <XCircle className="w-4 h-4" />
              <span>{t.history.timeouts}</span>
            </div>
            <p className="text-2xl font-mono font-bold text-destructive">
              {stats.timeoutCount}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">{t.history.recentSessions}</h3>
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
          {history.slice(0, 50).map((record) => (
            <div
              key={record.id}
              className="flex items-center justify-between bg-card border border-border rounded-lg p-3"
            >
              <div className="flex items-center gap-3">
                {record.isSuccess && !record.isTimeout ? (
                  <CheckCircle className="w-5 h-5 text-primary" />
                ) : (
                  <XCircle className="w-5 h-5 text-destructive" />
                )}
                <div>
                  <p className="text-sm font-medium">
                    {record.isTimeout ? t.history.timeout : t.history.completed}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(record.timestamp, locale)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="font-mono">{formatTime(record.elapsedTime)}</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <AlertCircle
                    className={`w-4 h-4 ${
                      record.errorCount > 0
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                    }`}
                  />
                  <span
                    className={`font-mono ${
                      record.errorCount > 0 ? 'text-destructive' : ''
                    }`}
                  >
                    {record.errorCount}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
