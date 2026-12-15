export const MAX_HEARTS: number;
export const MAX_STREAK_FREEZES: number;
export const SHOP_PRICES: { streakFreeze: number; heartRefill: number };
export const XP_REWARDS: {
  firstLogOfDay: { xp: number; coins: number };
  noSpendDay: { xp: number; coins: number };
  savingsDeposit: { xp: number; coins: number };
};

export interface LevelInfo {
  level: number;
  title: string;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export interface CheckInResult {
  streak: number;
  streakFreezes: number;
  lastActiveDate: string;
  event: 'started' | 'already-active-today' | 'extended' | 'saved-by-freeze' | 'reset';
  freezeUsed: boolean;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
  claimed: boolean;
  rewardXp: number;
  rewardCoins: number;
}

export interface SevenDayItem {
  date: string;
  label: string;
  dayNumber: number;
  active: boolean;
  isToday: boolean;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export function getLevelInfo(totalXp: number): LevelInfo;
export function diffIsoDays(fromIso: string | null, toIso: string | null): number | null;
export function applyDailyCheckIn(
  state: { streak?: number; streakFreezes?: number; lastActiveDate?: string | null },
  todayIso: string
): CheckInResult;
export function evaluateBudgetHeartPenalty(params: {
  currentHearts: number;
  previousTodayExpense: number;
  newTodayExpense: number;
  dailyBudget: number;
}): { hearts: number; lostHeart: boolean };
export function evaluateDailyQuests(params: {
  todayTxCount?: number;
  todayExpense?: number;
  dailyBudget?: number;
  noSpendDay?: boolean;
  depositedToday?: boolean;
  claimedIds?: string[];
}): DailyQuestItem[];
export function purchaseShopItem(
  state: { coins?: number; hearts?: number; streakFreezes?: number },
  itemId: string
):
  | { ok: true; coins: number; hearts: number; streakFreezes: number }
  | { ok: false; error: string };
export function buildSevenDayStrip(
  todayIso: string,
  activeDatesSet: Set<string> | string[]
): SevenDayItem[];
export function evaluateBadges(params: {
  streak?: number;
  totalTransactions?: number;
  noSpendCount?: number;
  hearts?: number;
  completedGoalsCount?: number;
}): BadgeItem[];
