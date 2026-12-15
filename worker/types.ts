export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  daily_budget: number;
  xp: number;
  coins: number;
  hearts: number;
  streak: number;
  streak_freezes: number;
  last_active_date: string | null;
  created_at: string;
}

export interface CategoryRow {
  id: string;
  user_id: string;
  name: string;
  type: 'pemasukan' | 'pengeluaran';
  icon: string;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  category_id: string | null;
  category_name: string | null;
  category_icon: string | null;
  type: 'pemasukan' | 'pengeluaran';
  amount: number;
  description: string;
  date: string;
  created_at: string;
}

export interface DailyLogRow {
  id: string;
  user_id: string;
  date: string;
  no_spend_day: number;
  deposited_today: number;
  quest_claims_json: string;
  created_at: string;
}

export interface SavingsGoalRow {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  created_at: string;
}

export type AppEnv = {
  Bindings: Env;
  Variables: {
    user: UserRow;
    sessionTokenHash: string;
  };
};
