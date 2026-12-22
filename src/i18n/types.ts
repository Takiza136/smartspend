export type LanguageCode = 'id' | 'en';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeLabel: string;
}

export interface SmartSpendCopy {
  meta: {
    pageTitle: string;
    brandSubtitle: string;
  };
  months: [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  shortDays: [string, string, string, string, string, string, string]; // Sun..Sat
  common: {
    today: string;
    yesterday: string;
    close: string;
    cancel: string;
    yes: string;
    save: string;
    add: string;
    edit: string;
    delete: string;
    income: string;
    expense: string;
    coinsUnit: string;
    daysUnit: string;
    perDay: string;
    closeNotice: string;
  };
  levels: Record<number, string>;
  questsCatalog: Record<string, { title: string; description: string }>;
  badgesCatalog: Record<string, { title: string; description: string }>;
  shell: {
    nav: {
      home: string;
      quests: string;
      history: string;
      profile: string;
      ariaMain: string;
      ariaBottom: string;
    };
    quickAdd: string;
    quickAddTitle: string;
    themeAria: string;
    themeLight: string;
    themeDark: string;
    switchToLight: string;
    switchToDark: string;
    languageAria: string;
    cloudActive: string;
    demoLogin: string;
    demoCtaTop: string;
    resetTitle: string;
    reset: string;
    streakActiveTitle: (streak: number) => string;
    streakPendingTitle: (streak: number) => string;
    freezeActiveTitle: (count: number) => string;
    heartsTitle: (hearts: number) => string;
    coinsTitle: (coins: number) => string;
    mascot: {
      overBudget: string;
      noSpend: string;
      checkedIn: (streak: number) => string;
      pending: (nextDay: number) => string;
    };
    streakHeading: (streak: number) => string;
    todayQuestsTitle: string;
    viewAll: string;
    done: string;
    claim: string;
    focusGoalTitle: string;
    setAside: string;
  };
  home: {
    greeting: (name: string) => string;
    headlineOverBudget: string;
    headlineNoSpend: string;
    headlineSafe: string;
    questsPill: (done: number, total: number) => string;
    remainingLabel: string;
    dailyTarget: (amount: string) => string;
    statusOverBudget: (excess: string) => string;
    statusNoSpend: string;
    statusCheckedIn: (streak: number) => string;
    statusPending: (nextDay: number) => string;
    recordTransaction: string;
    noSpendDone: string;
    noSpendAction: string;
    sevenDayTitle: string;
    streakCount: (streak: number) => string;
    todayActivity: string;
    quickIncome: string;
    monthlyNetBalance: string;
    chartsBtn: string;
    todayLogTitle: string;
    emptyNoSpendTitle: string;
    emptyDefaultTitle: string;
    emptyNoSpendSub: string;
    emptyDefaultSub: string;
  };
  quests: {
    eyebrow: string;
    title: string;
    coinsBadge: (coins: number) => string;
    dailySectionTitle: string;
    completedRatio: (claimed: number, total: number) => string;
    claimReward: string;
    inProgress: string;
    goalsTitle: string;
    closeForm: string;
    newGoal: string;
    goalNamePlaceholder: string;
    goalTargetPlaceholder: string;
    createGoalBtn: string;
    emptyGoals: string;
    achievedBadge: string;
    deleteGoalAria: (title: string) => string;
    customDepositPlaceholder: string;
    depositBtn: string;
    shopTitle: string;
    shopSubtitle: string;
    ownedLabel: (count: number, max: number) => string;
    freezeTitle: string;
    freezeDesc: string;
    freezeFull: (max: number) => string;
    redeemCoins: (price: number) => string;
    heartsLabel: (count: number, max: number) => string;
    heartTitle: string;
    heartDesc: string;
    heartsFull: (max: number) => string;
  };
  history: {
    eyebrow: string;
    title: string;
    tabTransactions: (count: number) => string;
    tabCategories: (count: number) => string;
    prevMonthAria: string;
    nextMonthAria: string;
    differenceLabel: string;
    searchPlaceholder: string;
    clearSearchAria: string;
    filterTypeAria: string;
    allTypes: string;
    filterCategoryAria: string;
    allCategories: string;
    emptyTitle: string;
    emptySub: string;
    editTxAria: string;
    deleteTxAria: string;
    newCategoryPlaceholder: string;
    newCategoryTypeAria: string;
    incomeCategoriesTitle: string;
    expenseCategoriesTitle: string;
    saveCategoryAria: string;
    cancelEditAria: string;
    editCategoryAria: (name: string) => string;
    deleteCategoryAria: (name: string) => string;
  };
  profile: {
    demoModeLabel: string;
    logout: string;
    loginCloud: string;
    statStreak: string;
    statTotalXp: string;
    statCoins: string;
    statBadges: string;
    analyticsTitle: string;
    analyticsSubtitle: string;
    badgesTitle: string;
    badgesUnlocked: (unlocked: number, total: number) => string;
    settingsTitle: string;
    languageLabel: string;
    languageHint: string;
    displayNameLabel: string;
    dailyBudgetLabel: string;
    activeTargetPrefix: string;
    activeTargetSuffix: string;
    exportJson: string;
    importJson: string;
    cloudEncrypted: string;
    localBrowserData: string;
    resetAllBtn: string;
    confirmResetLabel: string;
    confirmResetYes: string;
  };
  charts: {
    dailyTitle: string;
    dailySubtitle: string;
    datePrefix: (date: string) => string;
    monthEndingBalance: string;
    distributionTitle: string;
    byCategory: string;
    todayVsYesterday: string;
    todayExpenseLabel: string;
    yesterdayExpenseLabel: string;
    emptyCompare: string;
    emptyMonth: string;
    totalLabel: string;
  };
  addTxModal: {
    titleEdit: string;
    titleAdd: string;
    amountLabel: string;
    categoryLabel: string;
    noCategoriesNote: string;
    descLabel: string;
    descExpensePlaceholder: string;
    descIncomePlaceholder: string;
    dateLabel: string;
    errorMinAmount: string;
    errorMaxAmount: string;
    errorSaveFailed: string;
    saving: string;
    saveChanges: string;
    saveExpense: string;
    saveIncome: string;
  };
  authModal: {
    title: string;
    subtitle: string;
    tabLogin: string;
    tabRegister: string;
    nameLabel: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    processing: string;
    submitLogin: string;
    submitRegister: string;
    securityFooter: string;
    fallbackError: string;
  };
  toasts: {
    monthLoadFailed: string;
    txUpdated: string;
    txSaved: string;
    txDeleted: string;
    txDeleteFailed: string;
    overBudgetTitle: string;
    overBudgetDetail: string;
    streakLitTitle: (streak: number) => string;
    xpCoinsDetail: (xp: number, coins: number) => string;
    noSpendTitle: (streak: number) => string;
    noSpendDetail: (xp: number, coins: number, restoredHeart: boolean) => string;
    noSpendFailed: string;
    questClaimedTitle: string;
    questClaimFailed: string;
    freezeBought: string;
    heartRefilled: string;
    shopFailed: string;
    goalCreated: (title: string) => string;
    goalCreateFailed: string;
    goalDeposited: string;
    goalDepositFailed: string;
    goalDeleted: string;
    goalDeleteFailed: string;
    categoryCreated: (name: string) => string;
    categoryCreateFailed: string;
    categoryUpdated: string;
    categoryUpdateFailed: string;
    categoryDeleted: string;
    categoryDeleteFailed: string;
    settingsSaved: string;
    settingsSaveFailed: string;
    jsonExported: string;
    jsonImported: string;
    jsonImportFailed: string;
    cloudResetDone: string;
    demoResetDone: string;
    resetFailed: string;
    welcomeBack: (name: string) => string;
    connectedD1: string;
    cloudCreatedTitle: string;
    cloudCreatedDetail: (name: string) => string;
    loggedOut: string;
  };
}
