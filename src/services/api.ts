import type {
  AddTransactionPayload,
  AppUser,
  BootstrapData,
  CategoryItem,
  SavingsGoalItem,
} from '../types/app';
import type { TransactionType } from '../../lib/finance.mjs';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...(init?.headers || {}),
    },
  });

  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) {
    if (!data?.error && res.status >= 500) {
      throw new Error(
        'Server Cloud D1 belum terjangkau saat ini. Jalankan Worker atau lanjutkan di Mode Demo.'
      );
    }
    throw new Error(data?.error || `Permintaan gagal (${res.status}).`);
  }
  return data as T;
}

export const cloudApi = {
  async getMe(): Promise<{ user: AppUser } | null> {
    try {
      return await fetchJson<{ user: AppUser }>('/api/auth/me');
    } catch {
      return null;
    }
  },

  async getBootstrap(today: string, month: string): Promise<BootstrapData> {
    const params = new URLSearchParams({ today, month });
    return fetchJson<BootstrapData>(`/api/bootstrap?${params.toString()}`);
  },

  async createTransaction(payload: AddTransactionPayload & { today: string }) {
    return fetchJson<{
      id: string;
      feedback: {
        streakEvent: string;
        freezeUsed: boolean;
        xpDelta: number;
        coinsDelta: number;
        lostHeart: boolean;
      };
      user: AppUser;
    }>('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateTransaction(id: string, payload: AddTransactionPayload & { today?: string }) {
    return fetchJson<{ ok: boolean; id: string }>(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteTransaction(id: string) {
    return fetchJson<{ ok: boolean }>(`/api/transactions/${id}`, {
      method: 'DELETE',
    });
  },

  async createCategory(payload: { name: string; type: TransactionType; icon?: string }) {
    return fetchJson<{ category: CategoryItem }>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateCategory(id: string, payload: { name: string; type: TransactionType; icon?: string }) {
    return fetchJson<{ category: CategoryItem }>(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteCategory(id: string) {
    return fetchJson<{ ok: boolean }>(`/api/categories/${id}`, {
      method: 'DELETE',
    });
  },

  async markNoSpendDay(today: string) {
    return fetchJson<{
      ok: boolean;
      feedback: {
        streakEvent: string;
        xpDelta: number;
        coinsDelta: number;
        restoredHeart: boolean;
      };
      user: AppUser;
    }>('/api/gamification/no-spend', {
      method: 'POST',
      body: JSON.stringify({ today }),
    });
  },

  async claimQuest(questId: string, today: string) {
    return fetchJson<{
      ok: boolean;
      rewardXp: number;
      rewardCoins: number;
      user: AppUser;
    }>('/api/gamification/quests/claim', {
      method: 'POST',
      body: JSON.stringify({ questId, today }),
    });
  },

  async buyShopItem(itemId: 'streak-freeze' | 'heart-refill') {
    return fetchJson<{ ok: boolean; user: AppUser }>('/api/gamification/shop/buy', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    });
  },

  async createGoal(payload: { title: string; targetAmount: number; currentAmount?: number }) {
    return fetchJson<{ goal: SavingsGoalItem }>('/api/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async depositGoal(id: string, amount: number, today: string) {
    return fetchJson<{
      ok: boolean;
      currentAmount: number;
      xpDelta: number;
      coinsDelta: number;
      user: AppUser;
    }>(`/api/goals/${id}/deposit`, {
      method: 'POST',
      body: JSON.stringify({ amount, today }),
    });
  },

  async deleteGoal(id: string) {
    return fetchJson<{ ok: boolean }>(`/api/goals/${id}`, {
      method: 'DELETE',
    });
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    dailyBudget?: number;
  }) {
    return fetchJson<{ user: AppUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async login(payload: { email: string; password: string }) {
    return fetchJson<{ user: AppUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async logout() {
    return fetchJson<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  },

  async updateSettings(payload: { name?: string; dailyBudget?: number }) {
    return fetchJson<{ user: AppUser }>('/api/profile/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async resetAllData() {
    return fetchJson<{ ok: boolean; user: AppUser }>('/api/data/reset', {
      method: 'POST',
    });
  },
};
