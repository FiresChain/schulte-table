'use client';

import { useState, useEffect, useCallback } from 'react';
import type {
  TrainingConfig,
  TrainingResult,
  BestRecord,
  CustomPreset,
} from '@/lib/schulte-types';
import type { Language } from '@/lib/translations';

const STORAGE_PREFIX = 'schulteTable.v1';

const defaultConfig: TrainingConfig = {
  contentMode: 'numbers',
  gridSize: 5,
  timingMode: 'countup',
  countdownDuration: 60,
  markingMode: 'persistent',
  allowMemory: false,
  customContent: [],
};

function normalizeConfig(config: Partial<TrainingConfig> | null): TrainingConfig {
  return {
    ...defaultConfig,
    ...config,
    customContent: Array.isArray(config?.customContent) ? config.customContent : [],
    allowMemory: Boolean(config?.allowMemory),
  };
}

function getConfigLabel(config: TrainingConfig): string {
  const base = `${config.contentMode}-${config.gridSize}x${config.gridSize}-${config.timingMode}-${config.allowMemory ? 'memory' : 'direct'}`;
  if (config.timingMode === 'countdown') {
    return `${base}-${config.countdownDuration}s`;
  }
  return base;
}

export function useSchulteStorage() {
  const [config, setConfig] = useState<TrainingConfig>(defaultConfig);
  const [history, setHistory] = useState<TrainingResult[]>([]);
  const [bestRecords, setBestRecords] = useState<Record<string, BestRecord>>({});
  const [presets, setPresets] = useState<CustomPreset[]>([]);
  const [customDraft, setCustomDraft] = useState<string>('');
  const [locale, setLocale] = useState<Language>('en');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const storedConfig = localStorage.getItem(`${STORAGE_PREFIX}.config`);
      const storedHistory = localStorage.getItem(`${STORAGE_PREFIX}.history`);
      const storedBest = localStorage.getItem(`${STORAGE_PREFIX}.bestRecords`);
      const storedPresets = localStorage.getItem(`${STORAGE_PREFIX}.presets`);
      const storedDraft = localStorage.getItem(`${STORAGE_PREFIX}.customDraft`);
      const storedLocale = localStorage.getItem(`${STORAGE_PREFIX}.locale`);

      if (storedConfig) setConfig(normalizeConfig(JSON.parse(storedConfig)));
      if (storedHistory) setHistory(JSON.parse(storedHistory));
      if (storedBest) setBestRecords(JSON.parse(storedBest));
      if (storedPresets) setPresets(JSON.parse(storedPresets));
      if (storedDraft) setCustomDraft(storedDraft);
      if (storedLocale === 'en' || storedLocale === 'zh-CN') {
        setLocale(storedLocale);
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e);
    }

    setIsLoaded(true);
  }, []);

  // Save config
  const updateConfig = useCallback((updates: Partial<TrainingConfig>) => {
    setConfig((prev) => {
      const newConfig = normalizeConfig({ ...prev, ...updates });
      localStorage.setItem(`${STORAGE_PREFIX}.config`, JSON.stringify(newConfig));
      return newConfig;
    });
  }, []);

  const updateLocale = useCallback((value: Language) => {
    setLocale(value);
    localStorage.setItem(`${STORAGE_PREFIX}.locale`, value);
  }, []);

  // Save result
  const saveResult = useCallback((result: Omit<TrainingResult, 'id' | 'timestamp' | 'dateBucket' | 'configLabel'>) => {
    const now = Date.now();
    const date = new Date(now);
    const dateBucket = date.toISOString().split('T')[0];
    const configLabel = getConfigLabel(config);

    const fullResult: TrainingResult = {
      ...result,
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      dateBucket,
      configLabel,
    };

    setHistory((prev) => {
      const newHistory = [fullResult, ...prev];
      localStorage.setItem(`${STORAGE_PREFIX}.history`, JSON.stringify(newHistory));
      return newHistory;
    });

    // Update best record only on success
    if (result.isSuccess && !result.isTimeout) {
      setBestRecords((prev) => {
        const currentBest = prev[configLabel];
        if (!currentBest || result.elapsedTime < currentBest.elapsedTime) {
          const newRecords = {
            ...prev,
            [configLabel]: {
              configLabel,
              elapsedTime: result.elapsedTime,
              errorCount: result.errorCount,
              timestamp: now,
            },
          };
          localStorage.setItem(`${STORAGE_PREFIX}.bestRecords`, JSON.stringify(newRecords));
          return newRecords;
        }
        return prev;
      });
    }

    return fullResult;
  }, [config]);

  // Save custom draft
  const updateCustomDraft = useCallback((draft: string) => {
    setCustomDraft(draft);
    localStorage.setItem(`${STORAGE_PREFIX}.customDraft`, draft);
  }, []);

  // Preset management
  const savePreset = useCallback((name: string, content: string[]) => {
    const preset: CustomPreset = {
      id: `preset-${Date.now()}`,
      name,
      content,
    };
    setPresets((prev) => {
      const newPresets = [...prev, preset];
      localStorage.setItem(`${STORAGE_PREFIX}.presets`, JSON.stringify(newPresets));
      return newPresets;
    });
    return preset;
  }, []);

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => {
      const newPresets = prev.filter((p) => p.id !== id);
      localStorage.setItem(`${STORAGE_PREFIX}.presets`, JSON.stringify(newPresets));
      return newPresets;
    });
  }, []);

  // Get filtered history for current config
  const getFilteredHistory = useCallback(() => {
    const configLabel = getConfigLabel(config);
    return history.filter((r) => r.configLabel === configLabel);
  }, [config, history]);

  // Get best record for current config
  const getCurrentBest = useCallback(() => {
    const configLabel = getConfigLabel(config);
    return bestRecords[configLabel] || null;
  }, [config, bestRecords]);

  return {
    config,
    updateConfig,
    locale,
    updateLocale,
    history,
    saveResult,
    getFilteredHistory,
    getCurrentBest,
    bestRecords,
    presets,
    savePreset,
    deletePreset,
    customDraft,
    updateCustomDraft,
    isLoaded,
    getConfigLabel: () => getConfigLabel(config),
  };
}
