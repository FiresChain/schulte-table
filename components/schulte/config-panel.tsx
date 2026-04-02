'use client';

import { useState } from 'react';
import { ChevronDown, Save, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { getCopy, type Language } from '@/lib/translations';
import type { TrainingConfig, ContentMode, TimingMode, MarkingMode, CustomPreset } from '@/lib/schulte-types';

interface ConfigPanelProps {
  config: TrainingConfig;
  onConfigChange: (updates: Partial<TrainingConfig>) => void;
  presets: CustomPreset[];
  onSavePreset: (name: string, content: string[]) => void;
  onDeletePreset: (id: string) => void;
  customDraft: string;
  onCustomDraftChange: (draft: string) => void;
  locale: Language;
  disabled?: boolean;
}

const gridSizeOptions = {
  numbers: [2, 3, 4, 5, 6, 7, 8, 9, 10],
  uppercase: [2, 3, 4, 5],
  lowercase: [2, 3, 4, 5],
  custom: [2, 3, 4, 5, 6, 7, 8, 9, 10],
};

function formatTemplate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (output, [key, value]) => output.replaceAll(`{${key}}`, String(value)),
    template
  );
}

export function ConfigPanel({
  config,
  onConfigChange,
  presets,
  onSavePreset,
  onDeletePreset,
  customDraft,
  onCustomDraftChange,
  locale,
  disabled,
}: ConfigPanelProps) {
  const [presetName, setPresetName] = useState('');
  const [customOpen, setCustomOpen] = useState(config.contentMode === 'custom');
  const t = getCopy(locale);

  const maxGridSize = gridSizeOptions[config.contentMode];
  const totalCells = config.gridSize * config.gridSize;

  const handleContentModeChange = (mode: ContentMode) => {
    const maxSize = gridSizeOptions[mode];
    const newGridSize = maxSize.includes(config.gridSize)
      ? config.gridSize
      : Math.min(config.gridSize, maxSize[maxSize.length - 1]);
    onConfigChange({ contentMode: mode, gridSize: newGridSize });
    if (mode === 'custom') setCustomOpen(true);
  };

  const handleCustomContentChange = (text: string) => {
    onCustomDraftChange(text);
    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    onConfigChange({ customContent: lines });
  };

  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    const lines = customDraft
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;
    onSavePreset(presetName.trim(), lines);
    setPresetName('');
  };

  const handleLoadPreset = (preset: CustomPreset) => {
    onCustomDraftChange(preset.content.join('\n'));

    const count = preset.content.length;
    const sqrt = Math.sqrt(count);
    if (Number.isInteger(sqrt) && sqrt >= 2 && sqrt <= 10) {
      onConfigChange({
        contentMode: 'custom',
        gridSize: sqrt,
        customContent: preset.content,
      });
      return;
    }

    onConfigChange({ contentMode: 'custom', customContent: preset.content });
  };

  const customContentLines = customDraft
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const customContentValid = customContentLines.length === totalCells;
  const customContentUnique = new Set(customContentLines).size === customContentLines.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">{t.config.contentMode}</Label>
        <Select
          value={config.contentMode}
          onValueChange={(v) => handleContentModeChange(v as ContentMode)}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="numbers">{t.config.numbers}</SelectItem>
            <SelectItem value="uppercase">{t.config.uppercase}</SelectItem>
            <SelectItem value="lowercase">{t.config.lowercase}</SelectItem>
            <SelectItem value="custom">{t.config.custom}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">
          {t.config.gridSize} ({config.gridSize}×{config.gridSize} = {totalCells} {t.config.cells})
        </Label>
        <Select
          value={String(config.gridSize)}
          onValueChange={(v) => onConfigChange({ gridSize: parseInt(v, 10) })}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {maxGridSize.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}×{size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">{t.config.timingMode}</Label>
        <Select
          value={config.timingMode}
          onValueChange={(v) => onConfigChange({ timingMode: v as TimingMode })}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="countup">{t.config.countUp}</SelectItem>
            <SelectItem value="countdown">{t.config.countdown}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {config.timingMode === 'countdown' && (
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground">{t.config.countdownDuration}</Label>
          <Select
            value={String(config.countdownDuration)}
            onValueChange={(v) => onConfigChange({ countdownDuration: parseInt(v, 10) })}
            disabled={disabled}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[30, 60, 120].map((value) => (
                <SelectItem key={value} value={String(value)}>
                  {value} {t.config.seconds}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">{t.config.markingMode}</Label>
        <Select
          value={config.markingMode}
          onValueChange={(v) => onConfigChange({ markingMode: v as MarkingMode })}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="persistent">{t.config.persistentMark}</SelectItem>
            <SelectItem value="latest">{t.config.latestOnly}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-card p-4">
        <div className="space-y-1">
          <div className="font-medium">{t.config.memorizationMode}</div>
          <p className="text-sm text-muted-foreground">{t.config.memorizationDescription}</p>
        </div>
        <div className="rounded-lg border border-border bg-secondary p-1">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="sm"
              variant={config.allowMemory ? 'default' : 'ghost'}
              className="min-w-16"
              disabled={disabled}
              onClick={() => onConfigChange({ allowMemory: true })}
            >
              {t.config.memorizationOn}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={!config.allowMemory ? 'default' : 'ghost'}
              className="min-w-16"
              disabled={disabled}
              onClick={() => onConfigChange({ allowMemory: false })}
            >
              {t.config.memorizationOff}
            </Button>
          </div>
        </div>
      </div>

      {config.contentMode === 'custom' && (
        <Collapsible open={customOpen} onOpenChange={setCustomOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between" disabled={disabled}>
              <span>{t.config.customContent}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${customOpen ? 'rotate-180' : ''}`}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            {presets.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">{t.config.loadPreset}</Label>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset) => (
                    <div key={preset.id} className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleLoadPreset(preset)}
                        disabled={disabled}
                        className="text-xs"
                      >
                        <Upload className="w-3 h-3 mr-1" />
                        {preset.name}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeletePreset(preset.id)}
                        disabled={disabled}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                {formatTemplate(t.config.contentHelp, { count: totalCells })}
              </Label>
              <Textarea
                value={customDraft}
                onChange={(e) => handleCustomContentChange(e.target.value)}
                placeholder={formatTemplate(t.config.contentPlaceholder, { count: totalCells })}
                rows={6}
                disabled={disabled}
                className="font-mono text-sm"
              />
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={
                    customContentValid
                      ? 'text-primary'
                      : 'text-muted-foreground'
                  }
                >
                  {formatTemplate(t.config.itemCount, {
                    current: customContentLines.length,
                    total: totalCells,
                  })}
                </span>
                {!customContentUnique && customContentLines.length > 0 && (
                  <span className="text-destructive">{t.config.duplicatesFound}</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Input
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder={t.config.presetName}
                className="flex-1"
                disabled={disabled}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleSavePreset}
                disabled={
                  disabled ||
                  !presetName.trim() ||
                  customContentLines.length === 0
                }
              >
                <Save className="w-4 h-4 mr-1" />
                {t.config.save}
              </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
