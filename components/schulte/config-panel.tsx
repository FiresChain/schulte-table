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
import type { TrainingConfig, ContentMode, TimingMode, MarkingMode, CustomPreset } from '@/lib/schulte-types';

interface ConfigPanelProps {
  config: TrainingConfig;
  onConfigChange: (updates: Partial<TrainingConfig>) => void;
  presets: CustomPreset[];
  onSavePreset: (name: string, content: string[]) => void;
  onDeletePreset: (id: string) => void;
  onLoadPreset: (preset: CustomPreset) => void;
  customDraft: string;
  onCustomDraftChange: (draft: string) => void;
  disabled?: boolean;
}

const gridSizeOptions = {
  numbers: [2, 3, 4, 5, 6, 7, 8, 9, 10],
  uppercase: [2, 3, 4, 5],
  lowercase: [2, 3, 4, 5],
  custom: [2, 3, 4, 5, 6, 7, 8, 9, 10],
};

export function ConfigPanel({
  config,
  onConfigChange,
  presets,
  onSavePreset,
  onDeletePreset,
  onLoadPreset,
  customDraft,
  onCustomDraftChange,
  disabled,
}: ConfigPanelProps) {
  const [presetName, setPresetName] = useState('');
  const [customOpen, setCustomOpen] = useState(config.contentMode === 'custom');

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
    onConfigChange({ customContent: preset.content });
    
    // Auto-infer grid size if perfect square
    const count = preset.content.length;
    const sqrt = Math.sqrt(count);
    if (Number.isInteger(sqrt) && sqrt >= 2 && sqrt <= 10) {
      onConfigChange({ 
        contentMode: 'custom',
        gridSize: sqrt, 
        customContent: preset.content 
      });
    }
    onLoadPreset(preset);
  };

  const customContentLines = customDraft
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  const customContentValid = customContentLines.length === totalCells;
  const customContentUnique = new Set(customContentLines).size === customContentLines.length;

  return (
    <div className="space-y-6">
      {/* Content Mode */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Content Mode</Label>
        <Select
          value={config.contentMode}
          onValueChange={(v) => handleContentModeChange(v as ContentMode)}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="numbers">Numbers</SelectItem>
            <SelectItem value="uppercase">Uppercase Letters</SelectItem>
            <SelectItem value="lowercase">Lowercase Letters</SelectItem>
            <SelectItem value="custom">Custom Content</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid Size */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">
          Grid Size ({config.gridSize}×{config.gridSize} = {totalCells} cells)
        </Label>
        <Select
          value={String(config.gridSize)}
          onValueChange={(v) => onConfigChange({ gridSize: parseInt(v) })}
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

      {/* Timing Mode */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Timing Mode</Label>
        <Select
          value={config.timingMode}
          onValueChange={(v) => onConfigChange({ timingMode: v as TimingMode })}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="countup">Count Up</SelectItem>
            <SelectItem value="countdown">Countdown</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Countdown Duration */}
      {config.timingMode === 'countdown' && (
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground">Countdown Duration</Label>
          <Select
            value={String(config.countdownDuration)}
            onValueChange={(v) => onConfigChange({ countdownDuration: parseInt(v) })}
            disabled={disabled}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30 seconds</SelectItem>
              <SelectItem value="60">60 seconds</SelectItem>
              <SelectItem value="120">120 seconds</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Marking Mode */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Marking Mode</Label>
        <Select
          value={config.markingMode}
          onValueChange={(v) => onConfigChange({ markingMode: v as MarkingMode })}
          disabled={disabled}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="persistent">Persistent Mark</SelectItem>
            <SelectItem value="latest">Latest Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Custom Content Section */}
      {config.contentMode === 'custom' && (
        <Collapsible open={customOpen} onOpenChange={setCustomOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between" disabled={disabled}>
              <span>Custom Content</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${customOpen ? 'rotate-180' : ''}`}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            {/* Preset Loader */}
            {presets.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Load Preset</Label>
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

            {/* Content Editor */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                Content (one per line, need {totalCells} unique items)
              </Label>
              <Textarea
                value={customDraft}
                onChange={(e) => handleCustomContentChange(e.target.value)}
                placeholder={`Enter ${totalCells} items, one per line...`}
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
                  {customContentLines.length}/{totalCells} items
                </span>
                {!customContentUnique && customContentLines.length > 0 && (
                  <span className="text-destructive">Duplicates found!</span>
                )}
              </div>
            </div>

            {/* Save Preset */}
            <div className="flex items-center gap-2">
              <Input
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name..."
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
                Save
              </Button>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
