'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTheme } from 'next-themes';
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
import { getCopy } from '@/lib/translations';

type SheetType = 'settings' | 'history' | 'plan' | null;

export default function SchulteTablePage() {
  const [openSheet, setOpenSheet] = useState<SheetType>(null);
  const [isThemeReady, setIsThemeReady] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const [shouldResetOnClose, setShouldResetOnClose] = useState(false);
  const { theme, setTheme } = useTheme();

  const {
    config,
    updateConfig,
    locale,
    updateLocale,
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

  const t = getCopy(locale);
  const filteredHistory = getFilteredHistory();
  const currentBest = getCurrentBest();
  const configLabel = getConfigLabel();

  useEffect(() => {
    setIsThemeReady(true);
  }, []);

  const handleSaveResult = useCallback(
    (result: Parameters<typeof saveResult>[0]) => {
      saveResult(result);
      setOpenSheet('history');
      setShouldResetOnClose(true);
    },
    [saveResult]
  );

  const handleDataSheetChange = useCallback((open: boolean) => {
    if (open) {
      setOpenSheet(openSheet ?? 'history');
      return;
    }

    setOpenSheet(null);
    if (shouldResetOnClose) {
      setResetVersion((value) => value + 1);
      setShouldResetOnClose(false);
    }
  }, [openSheet, shouldResetOnClose]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const toggleLanguage = useCallback(() => {
    updateLocale(locale === 'en' ? 'zh-CN' : 'en');
  }, [locale, updateLocale]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">{t.page.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <SchultePlayground
        config={config}
        currentBest={currentBest}
        onSaveResult={handleSaveResult}
        onOpenSettings={() => setOpenSheet('settings')}
        onOpenHistory={() => setOpenSheet('history')}
        onOpenPlan={() => setOpenSheet('plan')}
        configLabel={configLabel}
        totalRuns={filteredHistory.length}
        locale={locale}
        theme={isThemeReady && theme === 'dark' ? 'dark' : 'light'}
        onToggleTheme={toggleTheme}
        onToggleLanguage={toggleLanguage}
        resetVersion={resetVersion}
      />

      <Sheet open={openSheet === 'settings'} onOpenChange={(open) => setOpenSheet(open ? 'settings' : null)}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{t.page.settingsTitle}</SheetTitle>
            <SheetDescription>{t.page.settingsDescription}</SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 pr-4">
            <div className="py-4">
              <ConfigPanel
                config={config}
                onConfigChange={updateConfig}
                presets={presets}
                onSavePreset={savePreset}
                onDeletePreset={deletePreset}
                locale={locale}
                customDraft={customDraft}
                onCustomDraftChange={updateCustomDraft}
              />
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <Sheet open={openSheet === 'history' || openSheet === 'plan'} onOpenChange={handleDataSheetChange}>
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <Tabs defaultValue={openSheet === 'plan' ? 'plan' : 'history'} className="flex flex-col h-full">
            <SheetHeader className="pb-0">
              <SheetTitle className="sr-only">
                {openSheet === 'plan' ? t.page.analyticsTab : t.page.historyTab}
              </SheetTitle>
              <div className="flex items-center justify-between">
                <TabsList className="grid grid-cols-2 w-fit">
                  <TabsTrigger value="history">{t.page.historyTab}</TabsTrigger>
                  <TabsTrigger value="plan">{t.page.analyticsTab}</TabsTrigger>
                </TabsList>
              </div>
              <SheetDescription className="text-xs">
                {t.page.viewingDataFor}: <span className="font-mono text-foreground">{configLabel}</span>
              </SheetDescription>
            </SheetHeader>

            <ScrollArea className="flex-1">
              <TabsContent value="history" className="p-4 mt-0">
                <HistoryPanel history={filteredHistory} locale={locale} />
              </TabsContent>
              <TabsContent value="plan" className="p-4 mt-0">
                <PlanPanel history={filteredHistory} locale={locale} />
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </SheetContent>
      </Sheet>
    </main>
  );
}
