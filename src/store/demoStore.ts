import {
  DEFAULT_CATEGORIES,
  DEFAULT_DAILY_BUDGET,
  VALID_TYPES,
  computeDashboardSummary,
  shiftIsoDate,
  validateTransactionInput,
  type TransactionType,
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
  purchaseShopItem,
} from '../../lib/gamification.mjs';
import type {
  AddTransactionPayload,
  BootstrapData,
  CategoryItem,
  SavingsGoalItem,
  TransactionItem,
} from '../types/app';

const STORAGE_KEY = 'smartspend-demo-v2';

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

  // Seed 5 consecutive days including 1 positive entry today with Quest #1 already claimed (green)
  // and Quest #2 ready to claim, while keeping No-Spend Day clickable for immediate demo exploration.
  return {
    name: 'Taqiyuddin',
    dailyBudget: DEFAULT_DAILY_BUDGET,
    xp: 185,
    coins: 90,
    hearts: MAX_HEARTS,
    streak: 5,
    streakFreezes: 1,
    lastActiveDate: todayIso,
    categories,
    transactions: [
      {
        id: 'demo-tx-6',
        type: 'pemasukan',
        amount: 50000,
        description: 'Bonus proyek & uang saku tambahan',
        date: todayIso,
        categoryId: 'cat-2',
        createdAt: `${todayIso}T08:30:00Z`,
      },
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
      [todayIso]: { noSpendDay: false, depositedToday: false, claimedIds: ['quest-daily-checkin'] },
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

  const mapTx = (tx: RawDemoState['transactions'][number]): TransactionItem => {
    const cat = tx.categoryId ? catMap.get(tx.categoryId) : undefined;
    return {
      ...tx,
      categoryName: cat?.name || 'Lainnya',
      categoryIcon: cat?.icon || 'tag',
    };
  };

  const allMappedTransactions: TransactionItem[] = state.transactions
    .slice()
    .sort((a, b) => (b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt.localeCompare(a.createdAt)))
    .map(mapTx);

  const monthTransactions = allMappedTransactions.filter((tx) => tx.date.startsWith(month));
  const todayTransactions = allMappedTransactions.filter((tx) => tx.date === todayIso);

  const summary = computeDashboardSummary(allMappedTransactions, {
    today: todayIso,
    month,
    dailyBudget: state.dailyBudget,
  });

  const todayLog = state.dailyLogs[todayIso] || {
    noSpendDay: false,
    depositedToday: false,
    claimedIds: [],
  };

  const todayTxCount = todayTransactions.length;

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
    todayTransactions,
    goals,
  };
}

export function addDemoTransaction(
  payload: AddTransactionPayload,
  todayIso: string,
  monthKey?: string
) {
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
    data: buildDemoBootstrap(todayIso, monthKey),
    feedback: {
      streakEvent: checkIn.event,
      freezeUsed: checkIn.freezeUsed,
      xpDelta,
      coinsDelta,
      lostHeart,
    },
  };
}

export function markDemoNoSpendDay(todayIso: string, monthKey?: string) {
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
    data: buildDemoBootstrap(todayIso, monthKey),
    feedback: {
      streakEvent: checkIn.event,
      xpDelta: XP_REWARDS.noSpendDay.xp,
      coinsDelta: XP_REWARDS.noSpendDay.coins,
      restoredHeart,
    },
  };
}

export function resetDemoWorkspace(todayIso: string, monthKey?: string): BootstrapData {
  const seeded = createSeedDemoState(todayIso);
  saveRawDemo(seeded);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function updateDemoTransaction(
  id: string,
  payload: AddTransactionPayload,
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const validation = validateTransactionInput(payload);
  if (!validation.valid) {
    throw new Error(validation.errors[0]);
  }
  const state = loadRawDemo(todayIso);
  const idx = state.transactions.findIndex((t) => t.id === id);
  if (idx === -1) {
    throw new Error('Transaksi tidak ditemukan.');
  }
  const nextDate = validation.sanitized.date || state.transactions[idx].date;
  state.transactions[idx] = {
    ...state.transactions[idx],
    type: validation.sanitized.type,
    amount: validation.sanitized.amount,
    description: validation.sanitized.description,
    categoryId: validation.sanitized.categoryId,
    date: nextDate,
  };
  if (validation.sanitized.type === 'pengeluaran' && nextDate === todayIso && state.dailyLogs[todayIso]) {
    state.dailyLogs[todayIso].noSpendDay = false;
  }
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function deleteDemoTransaction(
  id: string,
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const state = loadRawDemo(todayIso);
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length === before) {
    throw new Error('Transaksi tidak ditemukan.');
  }
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function createDemoCategory(
  payload: { name: string; type: TransactionType; icon?: string },
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const name = payload.name.trim();
  if (name.length < 2 || name.length > 40) {
    throw new Error('Nama kategori harus 2–40 karakter.');
  }
  if (!VALID_TYPES.includes(payload.type)) {
    throw new Error('Tipe kategori tidak valid.');
  }
  const state = loadRawDemo(todayIso);
  const dup = state.categories.some(
    (c) => c.type === payload.type && c.name.toLowerCase() === name.toLowerCase()
  );
  if (dup) {
    throw new Error('Kategori dengan nama dan tipe tersebut sudah ada.');
  }
  state.categories.push({
    id: `cat-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
    name,
    type: payload.type,
    icon: payload.icon || 'tag',
  });
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function updateDemoCategory(
  id: string,
  payload: { name: string; type: TransactionType; icon?: string },
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const name = payload.name.trim();
  if (name.length < 2 || name.length > 40) {
    throw new Error('Nama kategori harus 2–40 karakter.');
  }
  const state = loadRawDemo(todayIso);
  const target = state.categories.find((c) => c.id === id);
  if (!target) {
    throw new Error('Kategori tidak ditemukan.');
  }
  const dup = state.categories.some(
    (c) => c.id !== id && c.type === payload.type && c.name.toLowerCase() === name.toLowerCase()
  );
  if (dup) {
    throw new Error('Kategori dengan nama dan tipe tersebut sudah ada.');
  }
  target.name = name;
  target.type = payload.type;
  if (payload.icon) target.icon = payload.icon;
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function deleteDemoCategory(
  id: string,
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const state = loadRawDemo(todayIso);
  state.categories = state.categories.filter((c) => c.id !== id);
  state.transactions = state.transactions.map((t) =>
    t.categoryId === id ? { ...t, categoryId: null } : t
  );
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function claimDemoQuest(questId: string, todayIso: string, monthKey?: string) {
  const state = loadRawDemo(todayIso);
  const todayLog = state.dailyLogs[todayIso] || {
    noSpendDay: false,
    depositedToday: false,
    claimedIds: [],
  };

  const todayTxs = state.transactions.filter((tx) => tx.date === todayIso);
  const todayExpense = todayTxs
    .filter((tx) => tx.type === 'pengeluaran')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const quests = evaluateDailyQuests({
    todayTxCount: todayTxs.length,
    todayExpense,
    dailyBudget: state.dailyBudget,
    noSpendDay: todayLog.noSpendDay,
    depositedToday: todayLog.depositedToday,
    claimedIds: todayLog.claimedIds,
  });

  const target = quests.find((q) => q.id === questId);
  if (!target) throw new Error('Misi tidak ditemukan.');
  if (!target.completed) throw new Error('Misi belum selesai.');
  if (target.claimed) throw new Error('Hadiah misi ini sudah diklaim hari ini.');

  todayLog.claimedIds = [...todayLog.claimedIds, questId];
  state.dailyLogs[todayIso] = todayLog;
  state.xp += target.rewardXp;
  state.coins += target.rewardCoins;
  saveRawDemo(state);

  return {
    data: buildDemoBootstrap(todayIso, monthKey),
    rewardXp: target.rewardXp,
    rewardCoins: target.rewardCoins,
  };
}

export function buyDemoShopItem(
  itemId: 'streak-freeze' | 'heart-refill',
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const state = loadRawDemo(todayIso);
  const res = purchaseShopItem(
    { coins: state.coins, hearts: state.hearts, streakFreezes: state.streakFreezes },
    itemId
  );
  if (!res.ok) {
    throw new Error(res.error);
  }
  state.coins = res.coins;
  state.hearts = res.hearts;
  state.streakFreezes = res.streakFreezes;
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function createDemoGoal(
  payload: { title: string; targetAmount: number; currentAmount?: number },
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const title = payload.title.trim();
  const targetAmount = Math.round(Number(payload.targetAmount));
  const currentAmount = Math.max(0, Math.round(Number(payload.currentAmount) || 0));

  if (title.length < 2 || title.length > 60) {
    throw new Error('Nama target tabungan harus 2–60 karakter.');
  }
  if (!Number.isFinite(targetAmount) || targetAmount < 1000) {
    throw new Error('Target nominal minimal Rp 1.000.');
  }

  const state = loadRawDemo(todayIso);
  state.goals.unshift({
    id: `demo-goal-${Date.now()}`,
    title,
    targetAmount,
    currentAmount,
    createdAt: new Date().toISOString(),
  });
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function depositDemoGoal(
  goalId: string,
  amount: number,
  todayIso: string,
  monthKey?: string
) {
  const cleanAmount = Math.round(Number(amount));
  if (!Number.isFinite(cleanAmount) || cleanAmount < 1000) {
    throw new Error('Nominal setoran celengan minimal Rp 1.000.');
  }

  const state = loadRawDemo(todayIso);
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) throw new Error('Celengan target tidak ditemukan.');

  const todayLog = state.dailyLogs[todayIso] || {
    noSpendDay: false,
    depositedToday: false,
    claimedIds: [],
  };

  const firstDepositToday = !todayLog.depositedToday;
  const xpDelta = firstDepositToday ? XP_REWARDS.savingsDeposit.xp : 0;
  const coinsDelta = firstDepositToday ? XP_REWARDS.savingsDeposit.coins : 0;

  goal.currentAmount += cleanAmount;
  todayLog.depositedToday = true;
  state.dailyLogs[todayIso] = todayLog;
  state.xp += xpDelta;
  state.coins += coinsDelta;

  saveRawDemo(state);
  return {
    data: buildDemoBootstrap(todayIso, monthKey),
    xpDelta,
    coinsDelta,
  };
}

export function deleteDemoGoal(
  goalId: string,
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const state = loadRawDemo(todayIso);
  state.goals = state.goals.filter((g) => g.id !== goalId);
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function updateDemoSettings(
  payload: { name?: string; dailyBudget?: number },
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const state = loadRawDemo(todayIso);
  if (typeof payload.name === 'string' && payload.name.trim().length >= 2) {
    state.name = payload.name.trim().slice(0, 60);
  }
  const budget = Math.round(Number(payload.dailyBudget));
  if (Number.isFinite(budget) && budget >= 1000) {
    state.dailyBudget = budget;
  }
  saveRawDemo(state);
  return buildDemoBootstrap(todayIso, monthKey);
}

export function exportDemoJson(todayIso: string): string {
  const state = loadRawDemo(todayIso);
  return JSON.stringify(
    {
      app: 'SmartSpend',
      version: 2,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function importDemoJson(
  rawJson: string,
  todayIso: string,
  monthKey?: string
): BootstrapData {
  const parsed = JSON.parse(rawJson) as { data?: RawDemoState } | RawDemoState;
  const candidate = 'data' in parsed && parsed.data ? parsed.data : (parsed as RawDemoState);

  if (
    !candidate ||
    !Array.isArray(candidate.categories) ||
    !Array.isArray(candidate.transactions)
  ) {
    throw new Error('Format file backup JSON tidak valid.');
  }

  const cleanCategories: CategoryItem[] = candidate.categories
    .filter((c) => c && typeof c.name === 'string' && VALID_TYPES.includes(c.type))
    .map((c, idx) => ({
      id: typeof c.id === 'string' && c.id ? c.id : `cat-imp-${idx}`,
      name: c.name.trim().slice(0, 40) || 'Kategori',
      type: c.type,
      icon: typeof c.icon === 'string' && c.icon ? c.icon : 'tag',
    }));

  const cleanTransactions: RawDemoState['transactions'] = candidate.transactions
    .filter(
      (tx) =>
        tx &&
        VALID_TYPES.includes(tx.type) &&
        Number.isFinite(Number(tx.amount)) &&
        Number(tx.amount) >= 100 &&
        typeof tx.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(tx.date)
    )
    .map((tx, idx) => ({
      id: typeof tx.id === 'string' && tx.id ? tx.id : `tx-imp-${idx}`,
      type: tx.type,
      amount: Math.min(1_000_000_000_000, Math.round(Number(tx.amount))),
      description: typeof tx.description === 'string' ? tx.description.slice(0, 255) : '',
      date: tx.date,
      categoryId: typeof tx.categoryId === 'string' ? tx.categoryId : null,
      createdAt: typeof tx.createdAt === 'string' ? tx.createdAt : new Date().toISOString(),
    }));

  const cleanGoals: RawDemoState['goals'] = Array.isArray(candidate.goals)
    ? candidate.goals
        .filter((g) => g && typeof g.title === 'string' && Number(g.targetAmount) >= 1000)
        .map((g, idx) => ({
          id: typeof g.id === 'string' && g.id ? g.id : `goal-imp-${idx}`,
          title: g.title.trim().slice(0, 60) || 'Target Tabungan',
          targetAmount: Math.min(1_000_000_000_000, Math.round(Number(g.targetAmount))),
          currentAmount: Math.max(0, Math.min(1_000_000_000_000, Math.round(Number(g.currentAmount) || 0))),
          createdAt: typeof g.createdAt === 'string' ? g.createdAt : new Date().toISOString(),
        }))
    : [];

  const sanitized: RawDemoState = {
    name: typeof candidate.name === 'string' && candidate.name.trim() ? candidate.name.trim().slice(0, 60) : 'Pengguna',
    dailyBudget:
      Number.isFinite(Number(candidate.dailyBudget)) && Number(candidate.dailyBudget) >= 1000
        ? Math.min(1_000_000_000_000, Math.round(Number(candidate.dailyBudget)))
        : DEFAULT_DAILY_BUDGET,
    xp: Math.max(0, Math.round(Number(candidate.xp) || 0)),
    coins: Math.max(0, Math.round(Number(candidate.coins) || 0)),
    hearts: Math.max(0, Math.min(MAX_HEARTS, Math.round(Number(candidate.hearts) || MAX_HEARTS))),
    streak: Math.max(0, Math.round(Number(candidate.streak) || 0)),
    streakFreezes: Math.max(0, Math.min(2, Math.round(Number(candidate.streakFreezes) || 0))),
    lastActiveDate: typeof candidate.lastActiveDate === 'string' ? candidate.lastActiveDate : null,
    categories: cleanCategories,
    transactions: cleanTransactions,
    dailyLogs: candidate.dailyLogs && typeof candidate.dailyLogs === 'object' ? candidate.dailyLogs : {},
    goals: cleanGoals,
  };

  saveRawDemo(sanitized);
  return buildDemoBootstrap(todayIso, monthKey);
}
