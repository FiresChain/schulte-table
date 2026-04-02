export type Language = 'en' | 'zh-CN';

type TranslationMap = {
  page: {
    loading: string;
    settingsTitle: string;
    settingsDescription: string;
    historyTab: string;
    analyticsTab: string;
    viewingDataFor: string;
    toggleTheme: string;
    toggleLanguage: string;
  };
  playground: {
    title: string;
    subtitle: string;
    startTraining: string;
    customContentInvalid: string;
    runs: string;
    stop: string;
    memorizingTitle: string;
    memorizingDescription: string;
  };
  result: {
    completed: string;
    timeUp: string;
    newRecord: string;
    tryAgain: string;
    exit: string;
    errorSingular: string;
    errorPlural: string;
  };
  history: {
    emptyTitle: string;
    emptyDescription: string;
    best: string;
    average: string;
    activeDays: string;
    timeouts: string;
    recentSessions: string;
    timeout: string;
    completed: string;
  };
  analytics: {
    emptyTitle: string;
    emptyDescription: string;
    trackingDays: string;
    totalSessions: string;
    successRate: string;
    worstTime: string;
    activityHeatmap: string;
    dailyPerformance: string;
    less: string;
    more: string;
    sessions: string;
    success: string;
    timeout: string;
    best: string;
    average: string;
  };
  config: {
    contentMode: string;
    numbers: string;
    uppercase: string;
    lowercase: string;
    custom: string;
    gridSize: string;
    cells: string;
    timingMode: string;
    countUp: string;
    countdown: string;
    countdownDuration: string;
    seconds: string;
    markingMode: string;
    noMark: string;
    persistentMark: string;
    latestOnly: string;
    memorizationMode: string;
    memorizationDescription: string;
    memorizationOn: string;
    memorizationOff: string;
    customContent: string;
    loadPreset: string;
    contentHelp: string;
    contentPlaceholder: string;
    itemCount: string;
    duplicatesFound: string;
    presetName: string;
    save: string;
  };
};

const translations: Record<Language, TranslationMap> = {
  en: {
    page: {
      loading: 'Loading...',
      settingsTitle: 'Training Settings',
      settingsDescription: 'Configure your Schulte table training parameters',
      historyTab: 'History',
      analyticsTab: 'Analytics',
      viewingDataFor: 'Viewing data for',
      toggleTheme: 'Toggle theme',
      toggleLanguage: 'Switch language',
    },
    playground: {
      title: 'Schulte Table',
      subtitle: 'Train your peripheral vision and attention',
      startTraining: 'Start Training',
      customContentInvalid: 'Please configure valid custom content',
      runs: 'runs',
      stop: 'Stop',
      memorizingTitle: 'Memorization mode is on',
      memorizingDescription: 'The timer starts when you tap the first correct target.',
    },
    result: {
      completed: 'Completed!',
      timeUp: 'Time Up!',
      newRecord: 'New Personal Record!',
      tryAgain: 'Try Again',
      exit: 'Exit',
      errorSingular: 'error',
      errorPlural: 'errors',
    },
    history: {
      emptyTitle: 'No training records yet',
      emptyDescription: 'Complete a training session to see your history',
      best: 'Best',
      average: 'Average',
      activeDays: 'Active Days',
      timeouts: 'Timeouts',
      recentSessions: 'Recent Sessions',
      timeout: 'Timeout',
      completed: 'Completed',
    },
    analytics: {
      emptyTitle: 'No data to analyze',
      emptyDescription: 'Complete training sessions to see your progress',
      trackingDays: 'Tracking Days',
      totalSessions: 'Total Sessions',
      successRate: 'Success Rate',
      worstTime: 'Worst Time',
      activityHeatmap: 'Activity Heatmap',
      dailyPerformance: 'Daily Performance',
      less: 'Less',
      more: 'More',
      sessions: 'sessions',
      success: 'success',
      timeout: 'timeout',
      best: 'Best',
      average: 'Avg',
    },
    config: {
      contentMode: 'Content Mode',
      numbers: 'Numbers',
      uppercase: 'Uppercase Letters',
      lowercase: 'Lowercase Letters',
      custom: 'Custom Content',
      gridSize: 'Grid Size',
      cells: 'cells',
      timingMode: 'Timing Mode',
      countUp: 'Count Up',
      countdown: 'Countdown',
      countdownDuration: 'Countdown Duration',
      seconds: 'seconds',
      markingMode: 'Marking Mode',
      noMark: 'No Mark',
      persistentMark: 'Persistent Mark',
      latestOnly: 'Latest Only',
      memorizationMode: 'Allow Memorization',
      memorizationDescription: 'Show the board before timing starts. The timer begins on the first correct tap.',
      memorizationOn: 'Allowed',
      memorizationOff: 'Blocked',
      customContent: 'Custom Content',
      loadPreset: 'Load Preset',
      contentHelp: 'Content (one per line, need {count} unique items)',
      contentPlaceholder: 'Enter {count} items, one per line...',
      itemCount: '{current}/{total} items',
      duplicatesFound: 'Duplicates found!',
      presetName: 'Preset name...',
      save: 'Save',
    },
  },
  'zh-CN': {
    page: {
      loading: '加载中...',
      settingsTitle: '训练设置',
      settingsDescription: '配置舒尔特方格训练参数',
      historyTab: '记录',
      analyticsTab: '分析',
      viewingDataFor: '当前查看配置',
      toggleTheme: '切换主题',
      toggleLanguage: '切换语言',
    },
    playground: {
      title: '舒尔特方格',
      subtitle: '训练周边视觉与注意力',
      startTraining: '开始训练',
      customContentInvalid: '请先配置有效的自定义内容',
      runs: '次',
      stop: '停止',
      memorizingTitle: '已开启记忆模式',
      memorizingDescription: '点击第一个正确目标后才会开始计时。',
    },
    result: {
      completed: '已完成！',
      timeUp: '时间到！',
      newRecord: '新的个人纪录！',
      tryAgain: '再来一次',
      exit: '退出',
      errorSingular: '次错误',
      errorPlural: '次错误',
    },
    history: {
      emptyTitle: '还没有训练记录',
      emptyDescription: '完成一次训练后，这里会显示历史数据',
      best: '最佳成绩',
      average: '平均用时',
      activeDays: '活跃天数',
      timeouts: '超时次数',
      recentSessions: '最近记录',
      timeout: '超时',
      completed: '完成',
    },
    analytics: {
      emptyTitle: '还没有可分析的数据',
      emptyDescription: '完成训练后，这里会显示进步趋势',
      trackingDays: '记录天数',
      totalSessions: '总训练次数',
      successRate: '成功率',
      worstTime: '最慢用时',
      activityHeatmap: '活跃热力图',
      dailyPerformance: '每日表现',
      less: '少',
      more: '多',
      sessions: '次训练',
      success: '次成功',
      timeout: '次超时',
      best: '最佳',
      average: '平均',
    },
    config: {
      contentMode: '内容模式',
      numbers: '数字',
      uppercase: '大写字母',
      lowercase: '小写字母',
      custom: '自定义内容',
      gridSize: '网格尺寸',
      cells: '格',
      timingMode: '计时模式',
      countUp: '正计时',
      countdown: '倒计时',
      countdownDuration: '倒计时时长',
      seconds: '秒',
      markingMode: '标记模式',
      noMark: '无标记',
      persistentMark: '持续标记',
      latestOnly: '仅标记最新',
      memorizationMode: '允许记忆',
      memorizationDescription: '先展示棋盘再开始计时，点击第一个正确目标时开始计时。',
      memorizationOn: '允许',
      memorizationOff: '遮挡',
      customContent: '自定义内容',
      loadPreset: '加载预设',
      contentHelp: '内容列表（每行一个，需要 {count} 个不重复项目）',
      contentPlaceholder: '请输入 {count} 个项目，每行一个...',
      itemCount: '{current}/{total} 项',
      duplicatesFound: '发现重复内容',
      presetName: '预设名称...',
      save: '保存',
    },
  },
};

export function getCopy(locale: Language): TranslationMap {
  return translations[locale];
}
