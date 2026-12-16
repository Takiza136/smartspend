import type { AddTransactionPayload, AppUser, BootstrapData } from '../types/app';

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
};
