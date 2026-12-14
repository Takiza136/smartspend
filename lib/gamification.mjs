/**
 * SmartSpend Gamification Engine (Duolingo-inspired Habit Mechanics)
 * Zero-dependency pure functions for Streak, Streak Freeze, XP/Level, Budget Hearts, Quests, & Badges.
 */

import { shiftIsoDate } from './finance.mjs';

export const MAX_HEARTS = 5;
export const MAX_STREAK_FREEZES = 2;

export const SHOP_PRICES = {
  streakFreeze: 50,
  heartRefill: 35,
};

export const XP_REWARDS = {
  firstLogOfDay: { xp: 15, coins: 10 },
  noSpendDay: { xp: 40, coins: 25 },
  savingsDeposit: { xp: 25, coins: 15 },
};

const LEVEL_TITLES = [
  'Pemula Hemat',
  'Pencatat Rutin',
  'Penjaga Budget',
  'Strategi Cashflow',
  'Ahli Anti-Impulsif',
  'Kapten Finansial',
  'Arsitek Saldo',
  'Master SmartSpend',
];

/**
 * Hitung level, judul, dan progres XP ke level berikutnya.
 * Setiap level membutuhkan (level * 100) XP tambahan (Lv1->2: 100, Lv2->3: 200, dst.).
 */
export function getLevelInfo(totalXp) {
  const safeXp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  let remaining = safeXp;
  let required = 100;

  while (remaining >= required && level < LEVEL_TITLES.length) {
    remaining -= required;
    level += 1;
    required = level * 100;
  }

  const isMax = level >= LEVEL_TITLES.length;
  return {
    level,
    title: LEVEL_TITLES[level - 1] || LEVEL_TITLES[LEVEL_TITLES.length - 1],
    totalXp: safeXp,
    currentLevelXp: remaining,
    nextLevelXp: isMax ? required : required,
    progressPercent: isMax ? 100 : Math.min(100, Math.round((remaining / required) * 100)),
  };
}

/**
 * Hitung selisih hari antara dua tanggal YYYY-MM-DD (b - a).
 */
export function diffIsoDays(fromIso, toIso) {
  if (!fromIso || !toIso) return null;
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const ms1 = Date.UTC(y1, m1 - 1, d1);
  const ms2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((ms2 - ms1) / 86_400_000);
}

/**
 * Proses check-in aktivitas harian (catat transaksi atau No-Spend Day) untuk memperbarui streak.
 * Mendukung pemakaian Streak Freeze otomatis jika hanya terlewat tepat 1 hari.
 */
export function applyDailyCheckIn(state, todayIso) {
  const currentStreak = Math.max(0, Number(state.streak) || 0);
  const currentFreezes = Math.max(0, Number(state.streakFreezes) || 0);
  const lastActive = state.lastActiveDate || null;

  if (!lastActive) {
    return {
      streak: 1,
      streakFreezes: currentFreezes,
      lastActiveDate: todayIso,
      event: 'started',
      freezeUsed: false,
    };
  }

  const gap = diffIsoDays(lastActive, todayIso);
  if (gap === null || gap <= 0) {
    return {
      streak: Math.max(1, currentStreak),
      streakFreezes: currentFreezes,
      lastActiveDate: lastActive,
      event: 'already-active-today',
      freezeUsed: false,
    };
  }

  if (gap === 1) {
    return {
      streak: currentStreak + 1,
      streakFreezes: currentFreezes,
      lastActiveDate: todayIso,
      event: 'extended',
      freezeUsed: false,
    };
  }

  // Terlewat tepat 1 hari (gap === 2): gunakan Streak Freeze jika punya!
  if (gap === 2 && currentFreezes > 0) {
    return {
      streak: currentStreak + 1,
      streakFreezes: currentFreezes - 1,
      lastActiveDate: todayIso,
      event: 'saved-by-freeze',
      freezeUsed: true,
    };
  }

  // Terlewat lebih dari 1 hari (atau tidak punya freeze): streak reset ke 1
  return {
    streak: 1,
    streakFreezes: currentFreezes,
    lastActiveDate: todayIso,
    event: 'reset',
    freezeUsed: false,
  };
}

/**
 * Evaluasi perubahan Budget Hearts saat terjadi transaksi pengeluaran hari ini.
 * Jika sebelumnya belum melebihi dailyBudget dan sekarang melebihi -> kurangi 1 hati.
 */
export function evaluateBudgetHeartPenalty({
  currentHearts,
  previousTodayExpense,
  newTodayExpense,
  dailyBudget,
}) {
  const hearts = Math.max(0, Math.min(MAX_HEARTS, Number(currentHearts) || 0));
  const crossedThreshold = previousTodayExpense <= dailyBudget && newTodayExpense > dailyBudget;

  if (crossedThreshold && hearts > 0) {
    return {
      hearts: hearts - 1,
      lostHeart: true,
    };
  }
  return {
    hearts,
    lostHeart: false,
  };
}

/**
 * Bangun 3 Misi Harian (Daily Quests) dan status penyelesaiannya untuk hari ini.
 */
export function evaluateDailyQuests({
  todayTxCount = 0,
  todayExpense = 0,
  dailyBudget = 100000,
  noSpendDay = false,
  depositedToday = false,
  claimedIds = [],
}) {
  const claimedSet = new Set(claimedIds || []);
  const hasAnyActivity = todayTxCount > 0 || noSpendDay;

  const quests = [
    {
      id: 'quest-daily-checkin',
      title: 'Catat Aktivitas Hari Ini',
      description: 'Catat minimal 1 transaksi atau tandai No-Spend Day hari ini.',
      progress: hasAnyActivity ? 1 : 0,
      target: 1,
      completed: hasAnyActivity,
      claimed: claimedSet.has('quest-daily-checkin'),
      rewardXp: 20,
      rewardCoins: 15,
    },
    {
      id: 'quest-under-budget',
      title: 'Jaga Batas Harian',
      description: 'Pertahankan pengeluaran hari ini tidak melebihi target budget harian.',
      progress: hasAnyActivity && todayExpense <= dailyBudget ? 1 : 0,
      target: 1,
      completed: hasAnyActivity && todayExpense <= dailyBudget,
      claimed: claimedSet.has('quest-under-budget'),
      rewardXp: 30,
      rewardCoins: 20,
    },
    {
      id: 'quest-save-or-nospend',
      title: 'Aksi Hemat Ekstra',
      description: 'Sisihkan saldo ke Celengan Target atau selesaikan No-Spend Day.',
      progress: depositedToday || noSpendDay ? 1 : 0,
      target: 1,
      completed: depositedToday || noSpendDay,
      claimed: claimedSet.has('quest-save-or-nospend'),
      rewardXp: 35,
      rewardCoins: 25,
    },
  ];

  return quests;
}

/**
 * Transaksi Toko Koin: beli Streak Freeze atau pulihkan 1 Budget Heart.
 */
export function purchaseShopItem(state, itemId) {
  const coins = Math.max(0, Number(state.coins) || 0);
  const hearts = Math.max(0, Math.min(MAX_HEARTS, Number(state.hearts) || 0));
  const freezes = Math.max(0, Number(state.streakFreezes) || 0);

  if (itemId === 'streak-freeze') {
    if (freezes >= MAX_STREAK_FREEZES) {
      return { ok: false, error: `Maksimal menyimpan ${MAX_STREAK_FREEZES} Streak Freeze.` };
    }
    if (coins < SHOP_PRICES.streakFreeze) {
      return { ok: false, error: 'Koin belum cukup untuk membeli Streak Freeze.' };
    }
    return {
      ok: true,
      coins: coins - SHOP_PRICES.streakFreeze,
      hearts,
      streakFreezes: freezes + 1,
    };
  }

  if (itemId === 'heart-refill') {
    if (hearts >= MAX_HEARTS) {
      return { ok: false, error: 'Budget Hearts kamu sudah penuh.' };
    }
    if (coins < SHOP_PRICES.heartRefill) {
      return { ok: false, error: 'Koin belum cukup untuk memulihkan Budget Heart.' };
    }
    return {
      ok: true,
      coins: coins - SHOP_PRICES.heartRefill,
      hearts: Math.min(MAX_HEARTS, hearts + 1),
      streakFreezes: freezes,
    };
  }

  return { ok: false, error: 'Item toko tidak dikenal.' };
}

/**
 * Bangun strip 7 hari terakhir (status aktif / hari ini) untuk kalender mingguan ala Duolingo.
 */
export function buildSevenDayStrip(todayIso, activeDatesSet) {
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const active = activeDatesSet instanceof Set ? activeDatesSet : new Set(activeDatesSet || []);
  const strip = [];

  for (let offset = -6; offset <= 0; offset++) {
    const iso = shiftIsoDate(todayIso, offset);
    const [y, m, d] = iso.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    strip.push({
      date: iso,
      label: dayNames[dow],
      dayNumber: d,
      active: active.has(iso),
      isToday: offset === 0,
    });
  }

  return strip;
}

/**
 * Evaluasi koleksi Badges / Achievements untuk halaman Profil.
 */
export function evaluateBadges({
  streak = 0,
  totalTransactions = 0,
  noSpendCount = 0,
  hearts = MAX_HEARTS,
  completedGoalsCount = 0,
}) {
  return [
    {
      id: 'first-step',
      title: 'Langkah Pertama',
      description: 'Mencatat transaksi pertama di SmartSpend.',
      unlocked: totalTransactions >= 1,
    },
    {
      id: 'streak-7',
      title: 'Api 7 Hari',
      description: 'Menjaga streak pencatatan keuangan selama 7 hari beruntun.',
      unlocked: streak >= 7,
    },
    {
      id: 'nospend-hero',
      title: 'Pejuang No-Spend',
      description: 'Berhasil menyelesaikan minimal 3 Hari Tanpa Belanja.',
      unlocked: noSpendCount >= 3,
    },
    {
      id: 'budget-guardian',
      title: 'Penjaga Budget',
      description: 'Memiliki minimal 5 transaksi dengan Budget Hearts tetap penuh (5/5).',
      unlocked: totalTransactions >= 5 && hearts >= MAX_HEARTS,
    },
    {
      id: 'goal-achiever',
      title: 'Penabung Konsisten',
      description: 'Mencapai 100% pada minimal 1 Celengan Target.',
      unlocked: completedGoalsCount >= 1,
    },
  ];
}
