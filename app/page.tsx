'use client';

import { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SchultePlayground } from '@/components/schulte/schulte-playground';
import { ConfigPanel } from '@/components/schulte/config-panel';
import { HistoryPanel } from '@/components/schulte/history-panel';
import { PlanPanel } from '@/components/schulte/plan-panel';
import { useSchulteStorage } from '@/hooks/use-schulte-storage';

type SheetType = 'settings' | 'history' | 'plan' | null;

export default function SchulteTablePage() {
  const [openSheet, setOpenSheet] = useState<SheetType>(null);
  
  const {
    config,
    updateConfig,
    saveResult,
    getFilteredHistory,
    getCurrentBest,
    presets,
    savePreset,
    deletePreset,
    customDraft,
    updateCustomDraft,
    isLoaded,
    getConfigLabel,
  } = useSchulteStorage();

  const filteredHistory = getFilteredHistory();
  const currentBest = getCurrentBest();
  const configLabel = getConfigLabel();

  const handleSaveResult = useCallback(
    (result: Parameters<typeof saveResult>[0]) => {
      saveResult(result);
    },
    [saveResult]
  );

  const handleLoadPreset = useCallback(
    (preset: { id: string; name: string; content: string[] }) => {
      // Preset loading is handled in ConfigPanel
    },
    []
  );

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Main Training Playground */}
      <SchultePlayground
        config={config}
        currentBest={currentBest}
        onSaveResult={handleSaveResult}
        onOpenSettings={() => setOpenSheet('settings')}
        onOpenHistory={() => setOpenSheet('history')}
        onOpenPlan={() => setOpenSheet('plan')}
        configLabel={configLabel}
        totalRuns={filteredHistory.length}
      />

      {/* Settings Sheet */}
      <Sheet open={openSheet === 'settings'} onOpenChange={(open) => setOpenSheet(open ? 'settings' : null)}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Training Settings</SheetTitle>
            <SheetDescription>
              Configure your Schulte table training parameters
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 pr-4">
            <div className="py-4">
              <ConfigPanel
                config={config}
                onConfigChange={updateConfig}
                presets={presets}
                onSavePreset={savePreset}
                onDeletePreset={deletePreset}
                onLoadPreset={handleLoadPreset}
                customDraft={customDraft}
                onCustomDraftChange={updateCustomDraft}
              />
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* History & Plan Sheet */}
      <Sheet open={openSheet === 'history' || openSheet === 'plan'} onOpenChange={(open) => setOpenSheet(open ? openSheet : null)}>
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <Tabs defaultValue={openSheet === 'plan' ? 'plan' : 'history'} className="flex flex-col h-full">
            <SheetHeader className="pb-0">
              <div className="flex items-center justify-between">
                <TabsList className="grid grid-cols-2 w-fit">
                  <TabsTrigger value="history">History</TabsTrigger>
                  <TabsTrigger value="plan">Analytics</TabsTrigger>
                </TabsList>
              </div>
              <SheetDescription className="text-xs">
                Viewing data for: <span className="font-mono text-foreground">{configLabel}</span>
              </SheetDescription>
            </SheetHeader>

            <ScrollArea className="flex-1">
              <TabsContent value="history" className="p-4 mt-0">
                <HistoryPanel history={filteredHistory} />
              </TabsContent>
              <TabsContent value="plan" className="p-4 mt-0">
                <PlanPanel history={filteredHistory} />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </SheetContent>
      </Sheet>
    </main>
  );
}
