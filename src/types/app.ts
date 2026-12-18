import type { DashboardSummary, TransactionType } from '../../lib/finance.mjs';
import type {
  BadgeItem,
  DailyQuestItem,
  LevelInfo,
  SevenDayItem,
} from '../../lib/gamification.mjs';

export type NavTab = 'home' | 'quests' | 'history' | 'profile';
export type StorageMode = 'demo' | 'cloud';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  dailyBudget: number;
  xp: number;
  coins: number;
  hearts: number;
  streak: number;
  streakFreezes: number;
  lastActiveDate: string | null;
  levelInfo: LevelInfo;
  createdAt?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
}

export interface TransactionItem {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  categoryId: string | null;
  categoryName: string;
  categoryIcon?: string;
  createdAt?: string;
}

export interface SavingsGoalItem {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  progressPercent: number;
  completed: boolean;
  createdAt?: string;
}

export interface BootstrapData {
  user: AppUser;
  today: string;
  month: string;
  noSpendToday: boolean;
  summary: DashboardSummary;
  quests: DailyQuestItem[];
  sevenDayStrip: SevenDayItem[];
  badges: BadgeItem[];
  categories: CategoryItem[];
  transactions: TransactionItem[];
  todayTransactions: TransactionItem[];
  goals: SavingsGoalItem[];
}

export interface ToastNotice {
  id: number;
  tone: 'emerald' | 'amber' | 'rose' | 'neutral';
  title: string;
  detail?: string;
}

export interface AddTransactionPayload {
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string | null;
  date: string;
}
