'use client';

import { useMemo } from 'react';
import { Calendar, TrendingUp, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { getCopy, type Language } from '@/lib/translations';
import type { TrainingResult, DailyStats } from '@/lib/schulte-types';

interface PlanPanelProps {
  history: TrainingResult[];
  locale: Language;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getDailyStats(history: TrainingResult[]): DailyStats[] {
  const grouped = new Map<string, TrainingResult[]>();

  history.forEach((record) => {
    const existing = grouped.get(record.dateBucket) || [];
    grouped.set(record.dateBucket, [...existing, record]);
  });

  return Array.from(grouped.entries())
    .map(([date, records]) => {
      const successRecords = records.filter((r) => r.isSuccess && !r.isTimeout);
      const times = successRecords.map((r) => r.elapsedTime);

      return {
        date,
        count: records.length,
        best: times.length > 0 ? Math.min(...times) : 0,
        worst: times.length > 0 ? Math.max(...times) : 0,
        average: times.length > 0
          ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
          : 0,
        successCount: successRecords.length,
        timeoutCount: records.filter((r) => r.isTimeout).length,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function getHeatmapIntensity(count: number, maxCount: number): string {
  if (count === 0) return 'bg-secondary';
  const intensity = count / maxCount;
  if (intensity < 0.25) return 'bg-primary/25';
  if (intensity < 0.5) return 'bg-primary/50';
  if (intensity < 0.75) return 'bg-primary/75';
  return 'bg-primary';
}

export function PlanPanel({ history, locale }: PlanPanelProps) {
  const t = getCopy(locale);
  const dailyStats = useMemo(() => getDailyStats(history), [history]);

  const summaryStats = useMemo(() => {
    if (history.length === 0) return null;

    const successRecords = history.filter((r) => r.isSuccess && !r.isTimeout);
    const successRate = history.length > 0
      ? Math.round((successRecords.length / history.length) * 100)
      : 0;
    const worst = successRecords.length > 0
      ? Math.max(...successRecords.map((r) => r.elapsedTime))
      : null;

    return {
      trackingDays: dailyStats.length,
      totalSessions: history.length,
      successRate,
      worst,
    };
  }, [history, dailyStats]);

  const maxDailyCount = useMemo(
    () => Math.max(...dailyStats.map((d) => d.count), 1),
    [dailyStats]
  );

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <BarChart3 className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">{t.analytics.emptyTitle}</p>
        <p className="text-sm mt-1">{t.analytics.emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {summaryStats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <Calendar className="w-4 h-4" />
              <span>{t.analytics.trackingDays}</span>
            </div>
            <p className="text-2xl font-mono font-bold">{summaryStats.trackingDays}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>{t.analytics.totalSessions}</span>
            </div>
            <p className="text-2xl font-mono font-bold">{summaryStats.totalSessions}</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <CheckCircle className="w-4 h-4" />
              <span>{t.analytics.successRate}</span>
            </div>
            <p className="text-2xl font-mono font-bold text-primary">
              {summaryStats.successRate}%
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <XCircle className="w-4 h-4" />
              <span>{t.analytics.worstTime}</span>
            </div>
            <p className="text-2xl font-mono font-bold text-muted-foreground">
              {summaryStats.worst !== null ? formatTime(summaryStats.worst) : '—'}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          {t.analytics.activityHeatmap}
        </h3>
        <div className="flex flex-wrap gap-1">
          {dailyStats.slice(0, 90).map((day) => (
            <div
              key={day.date}
              className={`w-4 h-4 rounded-sm ${getHeatmapIntensity(day.count, maxDailyCount)} cursor-pointer group relative`}
              title={`${day.date}: ${day.count} ${t.analytics.sessions}`}
            >
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                <div className="bg-popover border border-border rounded-md p-2 text-xs whitespace-nowrap shadow-lg">
                  <p className="font-medium">{day.date}</p>
                  <p className="text-muted-foreground">
                    {day.count} {t.analytics.sessions} • {day.successCount} {t.analytics.success} • {day.timeoutCount} {t.analytics.timeout}
                  </p>
                  {day.best > 0 && (
                    <p className="text-primary">
                      {t.analytics.best}: {formatTime(day.best)} • {t.analytics.average}: {formatTime(day.average)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{t.analytics.less}</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-secondary" />
            <div className="w-3 h-3 rounded-sm bg-primary/25" />
            <div className="w-3 h-3 rounded-sm bg-primary/50" />
            <div className="w-3 h-3 rounded-sm bg-primary/75" />
            <div className="w-3 h-3 rounded-sm bg-primary" />
          </div>
          <span>{t.analytics.more}</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          {t.analytics.dailyPerformance}
        </h3>
        <div className="space-y-2">
          {dailyStats.slice(0, 14).map((day) => {
            const maxTime = Math.max(...dailyStats.map((d) => d.worst), 1);
            const bestWidth = day.best > 0 ? (day.best / maxTime) * 100 : 0;
            const worstWidth = day.worst > 0 ? (day.worst / maxTime) * 100 : 0;

            return (
              <div key={day.date} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-20 font-mono">
                  {day.date.slice(5)}
                </span>
                <div className="flex-1 h-4 bg-secondary rounded-full overflow-hidden relative">
                  {day.best > 0 && (
                    <>
                      <div
                        className="absolute h-full bg-muted-foreground/30 rounded-full"
                        style={{ width: `${worstWidth}%` }}
                      />
                      <div
                        className="absolute h-full bg-primary rounded-full"
                        style={{ width: `${bestWidth}%` }}
                      />
                    </>
                  )}
                </div>
                <span className="text-xs font-mono text-muted-foreground w-12">
                  {day.best > 0 ? formatTime(day.best) : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
