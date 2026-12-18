import type { Context } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import {
  DEFAULT_CATEGORIES,
  computeDashboardSummary,
  shiftIsoDate,
} from '../lib/finance.mjs';
import {
  buildSevenDayStrip,
  evaluateBadges,
  evaluateDailyQuests,
  getLevelInfo,
} from '../lib/gamification.mjs';
import type {
  AppEnv,
  CategoryRow,
  DailyLogRow,
  SavingsGoalRow,
  TransactionRow,
  UserRow,
} from './types';

export const SESSION_COOKIE_NAME = 'smartspend_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 hari

export function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isValidMonthKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}$/.test(value);
}

/**
 * Ambil tanggal hari ini (mengutamakan tanggal lokal klien yang tervalidasi agar WIB akurat).
 */
export function resolveTodayIso(candidate?: unknown): string {
  if (isValidIsoDate(candidate)) return candidate;
  // Default fallback: Asia/Jakarta (+07:00)
  const wibMs = Date.now() + 7 * 60 * 60 * 1000;
  return new Date(wibMs).toISOString().slice(0, 10);
}

export function isHttpsUrl(urlStr: string): boolean {
  try {
    return new URL(urlStr).protocol === 'https:';
  } catch {
    return true;
  }
}

export function attachSessionCookie(c: Context<AppEnv>, rawToken: string) {
  setCookie(c, SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isHttpsUrl(c.req.url),
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(c: Context<AppEnv>) {
  deleteCookie(c, SESSION_COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    secure: isHttpsUrl(c.req.url),
    sameSite: 'Lax',
  });
}

export function serializeUser(user: UserRow) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    dailyBudget: user.daily_budget,
    xp: user.xp,
    coins: user.coins,
    hearts: user.hearts,
    streak: user.streak,
    streakFreezes: user.streak_freezes,
    lastActiveDate: user.last_active_date,
    levelInfo: getLevelInfo(user.xp),
    createdAt: user.created_at,
  };
}

export async function seedDefaultCategories(db: D1Database, userId: string): Promise<void> {
  const statements = DEFAULT_CATEGORIES.map((cat) =>
    db
      .prepare(
        `INSERT OR IGNORE INTO categories (id, user_id, name, type, icon)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(crypto.randomUUID(), userId, cat.name, cat.type, cat.icon)
  );
  if (statements.length > 0) {
    await db.batch(statements);
  }
}

export async function getOrCreateDailyLog(
  db: D1Database,
  userId: string,
  date: string
): Promise<DailyLogRow> {
  const existing = await db
    .prepare(`SELECT * FROM daily_logs WHERE user_id = ? AND date = ?`)
    .bind(userId, date)
    .first<DailyLogRow>();

  if (existing) return existing;

  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO daily_logs (id, user_id, date, no_spend_day, deposited_today, quest_claims_json)
       VALUES (?, ?, ?, 0, 0, '[]')`
    )
    .bind(id, userId, date)
    .run();

  return {
    id,
    user_id: userId,
    date,
    no_spend_day: 0,
    deposited_today: 0,
    quest_claims_json: '[]',
    created_at: new Date().toISOString(),
  };
}

export function parseQuestClaims(rawJson: string | null | undefined): string[] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function buildBootstrapPayload(
  db: D1Database,
  user: UserRow,
  options: { today: string; month: string }
) {
  const { today, month } = options;
  const yesterday = shiftIsoDate(today, -1);
  const monthStart = `${month}-01`;
  const monthEnd = `${month}-31`;
  const stripStart = shiftIsoDate(today, -6);

  const [
    categoriesRes,
    monthAndRecentTxRes,
    goalsRes,
    todayLog,
    recentTxDatesRes,
    recentLogDatesRes,
    totalsRow,
    noSpendRow,
  ] = await Promise.all([
    db
      .prepare(`SELECT * FROM categories WHERE user_id = ? ORDER BY type ASC, name ASC`)
      .bind(user.id)
      .all<CategoryRow>(),
    db
      .prepare(
        `SELECT t.*, c.name AS category_name, c.icon AS category_icon
         FROM transactions t
         LEFT JOIN categories c ON c.id = t.category_id AND c.user_id = t.user_id
         WHERE t.user_id = ? AND ((t.date >= ? AND t.date <= ?) OR t.date IN (?, ?))
         ORDER BY t.date DESC, t.created_at DESC`
      )
      .bind(user.id, monthStart, monthEnd, today, yesterday)
      .all<TransactionRow>(),
    db
      .prepare(`SELECT * FROM savings_goals WHERE user_id = ? ORDER BY created_at DESC`)
      .bind(user.id)
      .all<SavingsGoalRow>(),
    db
      .prepare(`SELECT * FROM daily_logs WHERE user_id = ? AND date = ?`)
      .bind(user.id, today)
      .first<DailyLogRow>(),
    db
      .prepare(
        `SELECT DISTINCT date FROM transactions WHERE user_id = ? AND date >= ? AND date <= ?`
      )
      .bind(user.id, stripStart, today)
      .all<{ date: string }>(),
    db
      .prepare(
        `SELECT DISTINCT date FROM daily_logs WHERE user_id = ? AND no_spend_day = 1 AND date >= ? AND date <= ?`
      )
      .bind(user.id, stripStart, today)
      .all<{ date: string }>(),
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM transactions WHERE user_id = ?`)
      .bind(user.id)
      .first<{ cnt: number }>(),
    db
      .prepare(`SELECT COUNT(*) AS cnt FROM daily_logs WHERE user_id = ? AND no_spend_day = 1`)
      .bind(user.id)
      .first<{ cnt: number }>(),
  ]);

  const allFetchedTransactions = (monthAndRecentTxRes.results || []).map((row) => ({
    id: row.id,
    type: row.type,
    amount: row.amount,
    description: row.description,
    date: row.date,
    categoryId: row.category_id,
    categoryName: row.category_name || 'Lainnya',
    categoryIcon: row.category_icon || 'tag',
    createdAt: row.created_at,
  }));

  const transactions = allFetchedTransactions.filter((tx) => tx.date.startsWith(month));
  const todayTransactions = allFetchedTransactions.filter((tx) => tx.date === today);

  const summary = computeDashboardSummary(allFetchedTransactions, {
    today,
    month,
    dailyBudget: user.daily_budget,
  });

  const todayTxCount = todayTransactions.length;
  const noSpendToday = Boolean(todayLog && todayLog.no_spend_day === 1);
  const depositedToday = Boolean(todayLog && todayLog.deposited_today === 1);
  const claimedIds = parseQuestClaims(todayLog?.quest_claims_json);

  const quests = evaluateDailyQuests({
    todayTxCount,
    todayExpense: summary.pengeluaranHariIni,
    dailyBudget: user.daily_budget,
    noSpendDay: noSpendToday,
    depositedToday,
    claimedIds,
  });

  const activeDates = new Set<string>();
  for (const r of recentTxDatesRes.results || []) activeDates.add(r.date);
  for (const r of recentLogDatesRes.results || []) activeDates.add(r.date);
  if (user.last_active_date) activeDates.add(user.last_active_date);

  const sevenDayStrip = buildSevenDayStrip(today, activeDates);

  const goals = (goalsRes.results || []).map((g) => ({
    id: g.id,
    title: g.title,
    targetAmount: g.target_amount,
    currentAmount: g.current_amount,
    progressPercent:
      g.target_amount > 0 ? Math.min(100, Math.round((g.current_amount / g.target_amount) * 100)) : 0,
    completed: g.current_amount >= g.target_amount,
    createdAt: g.created_at,
  }));

  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const badges = evaluateBadges({
    streak: user.streak,
    totalTransactions: Number(totalsRow?.cnt) || 0,
    noSpendCount: Number(noSpendRow?.cnt) || 0,
    hearts: user.hearts,
    completedGoalsCount,
  });

  return {
    user: serializeUser(user),
    today,
    month,
    noSpendToday,
    summary,
    quests,
    sevenDayStrip,
    badges,
    categories: (categoriesRes.results || []).map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      icon: c.icon,
    })),
    transactions,
    todayTransactions,
    goals,
  };
}
