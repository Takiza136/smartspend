import {
  DEFAULT_CATEGORIES,
  DEFAULT_DAILY_BUDGET,
  computeDashboardSummary,
  shiftIsoDate,
  validateTransactionInput,
} from '../../lib/finance.mjs';
import {
  MAX_HEARTS,
  XP_REWARDS,
  applyDailyCheckIn,
  buildSevenDayStrip,
  evaluateBadges,
  evaluateBudgetHeartPenalty,
  evaluateDailyQuests,
  getLevelInfo,
} from '../../lib/gamification.mjs';
import type {
  AddTransactionPayload,
  BootstrapData,
  CategoryItem,
  SavingsGoalItem,
  TransactionItem,
} from '../types/app';

const STORAGE_KEY = 'smartspend-demo-v1';

interface DemoDailyLog {
  noSpendDay: boolean;
  depositedToday: boolean;
  claimedIds: string[];
}

interface RawDemoState {
  name: string;
  dailyBudget: number;
  xp: number;
  coins: number;
  hearts: number;
  streak: number;
  streakFreezes: number;
  lastActiveDate: string | null;
  categories: CategoryItem[];
  transactions: Array<{
    id: string;
    type: 'pemasukan' | 'pengeluaran';
    amount: number;
    description: string;
    date: string;
    categoryId: string | null;
    createdAt: string;
  }>;
  dailyLogs: Record<string, DemoDailyLog>;
  goals: Array<{
    id: string;
    title: string;
    targetAmount: number;
    currentAmount: number;
    createdAt: string;
  }>;
}

export function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createSeedDemoState(todayIso: string): RawDemoState {
  const categories: CategoryItem[] = DEFAULT_CATEGORIES.map((c, idx) => ({
    id: `cat-${idx + 1}`,
    name: c.name,
    type: c.type,
    icon: c.icon,
  }));

  const dMinus1 = shiftIsoDate(todayIso, -1);
  const dMinus2 = shiftIsoDate(todayIso, -2);
  const dMinus3 = shiftIsoDate(todayIso, -3);
  const dMinus4 = shiftIsoDate(todayIso, -4);

  // Seed 4 consecutive days up to yesterday (streak = 4) so the user's very first action today
  // immediately lights up day 5 and triggers the Duolingo-style streak celebration!
  return {
    name: 'Taqiyuddin',
    dailyBudget: DEFAULT_DAILY_BUDGET,
    xp: 165,
    coins: 75,
    hearts: MAX_HEARTS,
    streak: 4,
    streakFreezes: 1,
    lastActiveDate: dMinus1,
    categories,
    transactions: [
      {
        id: 'demo-tx-1',
        type: 'pemasukan',
        amount: 1500000,
        description: 'Uang saku & proyek freelance',
        date: dMinus4,
        categoryId: 'cat-1',
        createdAt: `${dMinus4}T09:00:00Z`,
      },
      {
        id: 'demo-tx-2',
        type: 'pengeluaran',
        amount: 38000,
        description: 'Makan siang & es teh',
        date: dMinus4,
        categoryId: 'cat-3',
        createdAt: `${dMinus4}T12:30:00Z`,
      },
      {
        id: 'demo-tx-3',
        type: 'pengeluaran',
        amount: 25000,
        description: 'Isi bensin motor',
        date: dMinus3,
        categoryId: 'cat-4',
        createdAt: `${dMinus3}T08:15:00Z`,
      },
      {
        id: 'demo-tx-4',
        type: 'pengeluaran',
        amount: 42000,
        description: 'Kopi bareng teman kelas',
        date: dMinus2,
        categoryId: 'cat-6',
        createdAt: `${dMinus2}T16:10:00Z`,
      },
      {
        id: 'demo-tx-5',
        type: 'pengeluaran',
        amount: 55000,
        description: 'Makan malam & belanja harian',
        date: dMinus1,
        categoryId: 'cat-3',
        createdAt: `${dMinus1}T19:05:00Z`,
      },
    ],
    dailyLogs: {
      [dMinus3]: { noSpendDay: false, depositedToday: true, claimedIds: ['quest-daily-checkin'] },
    },
    goals: [
      {
        id: 'demo-goal-1',
        title: 'Dana Darurat Mahasiswa',
        targetAmount: 2000000,
        currentAmount: 850000,
        createdAt: `${dMinus4}T10:00:00Z`,
      },
      {
        id: 'demo-goal-2',
        title: 'Upgrade Monitor Kerja',
        targetAmount: 1800000,
        currentAmount: 450000,
        createdAt: `${dMinus2}T11:00:00Z`,
      },
    ],
  };
}

function loadRawDemo(todayIso: string): RawDemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RawDemoState;
      if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.transactions)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed
  }
  const seeded = createSeedDemoState(todayIso);
  saveRawDemo(seeded);
  return seeded;
}

function saveRawDemo(state: RawDemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildDemoBootstrap(todayIso: string, monthKey?: string): BootstrapData {
  const state = loadRawDemo(todayIso);
  const month = monthKey || todayIso.slice(0, 7);
  const catMap = new Map(state.categories.map((c) => [c.id, c]));

  const monthTransactions: TransactionItem[] = state.transactions
    .filter((tx) => tx.date.startsWith(month))
    .sort((a, b) => (b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt.localeCompare(a.createdAt)))
    .map((tx) => {
      const cat = tx.categoryId ? catMap.get(tx.categoryId) : undefined;
      return {
        ...tx,
        categoryName: cat?.name || 'Lainnya',
        categoryIcon: cat?.icon || 'tag',
      };
    });

  const summary = computeDashboardSummary(monthTransactions, {
    today: todayIso,
    month,
    dailyBudget: state.dailyBudget,
  });

  const todayLog = state.dailyLogs[todayIso] || {
    noSpendDay: false,
    depositedToday: false,
    claimedIds: [],
  };

  const todayTxCount = monthTransactions.filter((tx) => tx.date === todayIso).length;

  const quests = evaluateDailyQuests({
    todayTxCount,
    todayExpense: summary.pengeluaranHariIni,
    dailyBudget: state.dailyBudget,
    noSpendDay: todayLog.noSpendDay,
    depositedToday: todayLog.depositedToday,
    claimedIds: todayLog.claimedIds,
  });

  const activeDates = new Set<string>();
  for (const tx of state.transactions) activeDates.add(tx.date);
  for (const [dateKey, log] of Object.entries(state.dailyLogs)) {
    if (log.noSpendDay) activeDates.add(dateKey);
  }
  if (state.lastActiveDate) activeDates.add(state.lastActiveDate);

  const sevenDayStrip = buildSevenDayStrip(todayIso, activeDates);

  const goals: SavingsGoalItem[] = state.goals.map((g) => ({
    ...g,
    progressPercent:
      g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0,
    completed: g.currentAmount >= g.targetAmount,
  }));

  const noSpendCount = Object.values(state.dailyLogs).filter((l) => l.noSpendDay).length;
  const badges = evaluateBadges({
    streak: state.streak,
    totalTransactions: state.transactions.length,
    noSpendCount,
    hearts: state.hearts,
    completedGoalsCount: goals.filter((g) => g.completed).length,
  });

  return {
    user: {
      id: 'demo-user',
      name: state.name,
      email: 'demo@smartspend.local',
      dailyBudget: state.dailyBudget,
      xp: state.xp,
      coins: state.coins,
      hearts: state.hearts,
      streak: state.streak,
      streakFreezes: state.streakFreezes,
      lastActiveDate: state.lastActiveDate,
      levelInfo: getLevelInfo(state.xp),
    },
    today: todayIso,
    month,
    noSpendToday: todayLog.noSpendDay,
    summary,
    quests,
    sevenDayStrip,
    badges,
    categories: state.categories,
    transactions: monthTransactions,
    goals,
  };
}

export function addDemoTransaction(payload: AddTransactionPayload, todayIso: string) {
  const validation = validateTransactionInput(payload);
  if (!validation.valid) {
    throw new Error(validation.errors[0]);
  }

  const state = loadRawDemo(todayIso);
  const { type, amount, description, categoryId } = validation.sanitized;
  const txDate = validation.sanitized.date || todayIso;

  const previousTodayExpense = state.transactions
    .filter((tx) => tx.date === todayIso && tx.type === 'pengeluaran')
    .reduce((sum, tx) => sum + tx.amount, 0);

  state.transactions.unshift({
    id: `demo-tx-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    type,
    amount,
    description,
    date: txDate,
    categoryId,
    createdAt: new Date().toISOString(),
  });

  if (type === 'pengeluaran' && txDate === todayIso && state.dailyLogs[todayIso]) {
    state.dailyLogs[todayIso].noSpendDay = false;
  }

  const checkIn = applyDailyCheckIn(
    {
      streak: state.streak,
      streakFreezes: state.streakFreezes,
      lastActiveDate: state.lastActiveDate,
    },
    todayIso
  );

  const earnedFirstLog = checkIn.event !== 'already-active-today';
  const xpDelta = earnedFirstLog ? XP_REWARDS.firstLogOfDay.xp : 0;
  const coinsDelta = earnedFirstLog ? XP_REWARDS.firstLogOfDay.coins : 0;

  let lostHeart = false;
  if (type === 'pengeluaran' && txDate === todayIso) {
    const heartEval = evaluateBudgetHeartPenalty({
      currentHearts: state.hearts,
      previousTodayExpense,
      newTodayExpense: previousTodayExpense + amount,
      dailyBudget: state.dailyBudget,
    });
    state.hearts = heartEval.hearts;
    lostHeart = heartEval.lostHeart;
  }

  state.streak = checkIn.streak;
  state.streakFreezes = checkIn.streakFreezes;
  state.lastActiveDate = checkIn.lastActiveDate;
  state.xp += xpDelta;
  state.coins += coinsDelta;

  saveRawDemo(state);
  return {
    data: buildDemoBootstrap(todayIso),
    feedback: {
      streakEvent: checkIn.event,
      freezeUsed: checkIn.freezeUsed,
      xpDelta,
      coinsDelta,
      lostHeart,
    },
  };
}

export function markDemoNoSpendDay(todayIso: string) {
  const state = loadRawDemo(todayIso);
  const todayExpense = state.transactions
    .filter((tx) => tx.date === todayIso && tx.type === 'pengeluaran')
    .reduce((sum, tx) => sum + tx.amount, 0);

  if (todayExpense > 0) {
    throw new Error('Sudah ada pengeluaran hari ini — tidak bisa menandai No-Spend Day.');
  }

  const existingLog = state.dailyLogs[todayIso] || {
    noSpendDay: false,
    depositedToday: false,
    claimedIds: [],
  };

  if (existingLog.noSpendDay) {
    throw new Error('No-Spend Day hari ini sudah tercatat.');
  }

  existingLog.noSpendDay = true;
  state.dailyLogs[todayIso] = existingLog;

  const checkIn = applyDailyCheckIn(
    {
      streak: state.streak,
      streakFreezes: state.streakFreezes,
      lastActiveDate: state.lastActiveDate,
    },
    todayIso
  );

  const restoredHeart = state.hearts < MAX_HEARTS;
  state.hearts = Math.min(MAX_HEARTS, state.hearts + 1);
  state.streak = checkIn.streak;
  state.streakFreezes = checkIn.streakFreezes;
  state.lastActiveDate = checkIn.lastActiveDate;
  state.xp += XP_REWARDS.noSpendDay.xp;
  state.coins += XP_REWARDS.noSpendDay.coins;

  saveRawDemo(state);
  return {
    data: buildDemoBootstrap(todayIso),
    feedback: {
      streakEvent: checkIn.event,
      xpDelta: XP_REWARDS.noSpendDay.xp,
      coinsDelta: XP_REWARDS.noSpendDay.coins,
      restoredHeart,
    },
  };
}

export function resetDemoWorkspace(todayIso: string): BootstrapData {
  const seeded = createSeedDemoState(todayIso);
  saveRawDemo(seeded);
  return buildDemoBootstrap(todayIso);
}
