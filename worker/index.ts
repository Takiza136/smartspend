import { Hono } from 'hono';
import { createMiddleware } from 'hono/factory';
import { getCookie } from 'hono/cookie';
import {
  DEFAULT_DAILY_BUDGET,
  VALID_TYPES,
  validateTransactionInput,
} from '../lib/finance.mjs';
import {
  MAX_HEARTS,
  XP_REWARDS,
  applyDailyCheckIn,
  evaluateBudgetHeartPenalty,
  evaluateDailyQuests,
  purchaseShopItem,
} from '../lib/gamification.mjs';
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from '../lib/security.mjs';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  attachSessionCookie,
  buildBootstrapPayload,
  clearSessionCookie,
  getOrCreateDailyLog,
  isValidMonthKey,
  parseQuestClaims,
  resolveTodayIso,
  seedDefaultCategories,
  serializeUser,
} from './helpers';
import type { AppEnv, CategoryRow, SavingsGoalRow, TransactionRow, UserRow } from './types';

// Dummy PBKDF2 hash used to equalize login response timing when email is not registered
const DUMMY_PASSWORD_HASH =
  'pbkdf2_sha256$100000$000102030405060708090a0b0c0d0e0f$000102030405060708090a0b0c0d0e0f000102030405060708090a0b0c0d0e0f';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createApp() {
  const app = new Hono<AppEnv>();

  // Global security headers
  app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (c.req.path.startsWith('/api/')) {
      c.header('Cache-Control', 'no-store');
    }
  });

  // Explicit structured JSON error handler (never leaks SQL/internal stack traces)
  app.onError((err, c) => {
    console.error(
      JSON.stringify({
        level: 'error',
        path: c.req.path,
        method: c.req.method,
        message: err instanceof Error ? err.message : 'Unexpected server error',
      })
    );
    return c.json({ error: 'Terjadi kesalahan pada server. Silakan coba lagi.' }, 500);
  });

  // Health check
  app.get('/api/health', async (c) => {
    const ping = await c.env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
    return c.json({
      ok: ping?.ok === 1,
      service: 'smartspend',
      runtime: 'cloudflare-workers',
    });
  });

  // ===========================================================================
  // AUTH ROUTES (PBKDF2-SHA256 + HttpOnly Session Cookie stored hashed in D1)
  // ===========================================================================

  app.post('/api/auth/register', async (c) => {
    const body = await c.req.json().catch(() => null);
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    const dailyBudgetRaw = Number(body?.dailyBudget ?? DEFAULT_DAILY_BUDGET);

    if (name.length < 2 || name.length > 60) {
      return c.json({ error: 'Nama harus antara 2 hingga 60 karakter.' }, 400);
    }
    if (!EMAIL_REGEX.test(email) || email.length > 120) {
      return c.json({ error: 'Format email tidak valid.' }, 400);
    }
    if (password.length < 8 || password.length > 128) {
      return c.json({ error: 'Password minimal 8 karakter.' }, 400);
    }

    const dailyBudget =
      Number.isFinite(dailyBudgetRaw) && dailyBudgetRaw >= 1000
        ? Math.round(dailyBudgetRaw)
        : DEFAULT_DAILY_BUDGET;

    const existing = await c.env.DB.prepare(`SELECT id FROM users WHERE email = ?`)
      .bind(email)
      .first<{ id: string }>();

    if (existing) {
      return c.json({ error: 'Email sudah terdaftar. Silakan masuk.' }, 409);
    }

    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    await c.env.DB.prepare(
      `INSERT INTO users (id, name, email, password_hash, daily_budget, xp, coins, hearts, streak, streak_freezes)
       VALUES (?, ?, ?, ?, ?, 0, 20, ?, 0, 0)`
    )
      .bind(userId, name, email, passwordHash, dailyBudget, MAX_HEARTS)
      .run();

    await seedDefaultCategories(c.env.DB, userId);

    const rawToken = generateSessionToken();
    const tokenHash = await hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

    await c.env.DB.prepare(
      `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)`
    )
      .bind(tokenHash, userId, expiresAt)
      .run();

    attachSessionCookie(c, rawToken);

    const createdUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(userId)
      .first<UserRow>();

    return c.json({ user: createdUser ? serializeUser(createdUser) : null }, 201);
  });

  app.post('/api/auth/login', async (c) => {
    const body = await c.req.json().catch(() => null);
    const email = String(body?.email ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');

    if (!email || !password) {
      return c.json({ error: 'Email dan password wajib diisi.' }, 400);
    }

    const user = await c.env.DB.prepare(`SELECT * FROM users WHERE email = ?`)
      .bind(email)
      .first<UserRow>();

    // Always run PBKDF2 verify to prevent timing-based account enumeration
    const hashToCheck = user ? user.password_hash : DUMMY_PASSWORD_HASH;
    const valid = await verifyPassword(password, hashToCheck);

    if (!user || !valid) {
      return c.json({ error: 'Email atau password salah.' }, 401);
    }

    // Clean up expired sessions for this user opportunistically
    const nowIso = new Date().toISOString();
    await c.env.DB.prepare(`DELETE FROM sessions WHERE user_id = ? AND expires_at <= ?`)
      .bind(user.id, nowIso)
      .run();

    const rawToken = generateSessionToken();
    const tokenHash = await hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

    await c.env.DB.prepare(
      `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)`
    )
      .bind(tokenHash, user.id, expiresAt)
      .run();

    attachSessionCookie(c, rawToken);
    return c.json({ user: serializeUser(user) });
  });

  app.post('/api/auth/logout', async (c) => {
    const rawToken = getCookie(c, SESSION_COOKIE_NAME);
    if (rawToken) {
      const tokenHash = await hashSessionToken(rawToken);
      await c.env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(tokenHash).run();
    }
    clearSessionCookie(c);
    return c.json({ ok: true });
  });

  // ===========================================================================
  // AUTH MIDDLEWARE FOR PROTECTED /api/* ROUTES
  // ===========================================================================

  const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
    const rawToken = getCookie(c, SESSION_COOKIE_NAME);
    if (!rawToken) {
      return c.json({ error: 'Silakan login terlebih dahulu.' }, 401);
    }

    const tokenHash = await hashSessionToken(rawToken);
    const nowIso = new Date().toISOString();

    const user = await c.env.DB.prepare(
      `SELECT u.*
       FROM sessions s
       INNER JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
      .bind(tokenHash, nowIso)
      .first<UserRow>();

    if (!user) {
      clearSessionCookie(c);
      return c.json({ error: 'Sesi telah berakhir. Silakan login kembali.' }, 401);
    }

    c.set('user', user);
    c.set('sessionTokenHash', tokenHash);
    await next();
  });

  app.get('/api/auth/me', requireAuth, (c) => {
    return c.json({ user: serializeUser(c.get('user')) });
  });

  // ===========================================================================
  // BOOTSTRAP (SINGLE ROUNDTRIP FOR ALL 4 TABS)
  // ===========================================================================

  app.get('/api/bootstrap', requireAuth, async (c) => {
    const user = c.get('user');
    const today = resolveTodayIso(c.req.query('today'));
    const monthParam = c.req.query('month');
    const month = isValidMonthKey(monthParam) ? monthParam : today.slice(0, 7);

    const payload = await buildBootstrapPayload(c.env.DB, user, { today, month });
    return c.json(payload);
  });

  // ===========================================================================
  // TRANSACTIONS CRUD + AUTOMATIC DUOLINGO HABIT UPDATES
  // ===========================================================================

  app.get('/api/transactions', requireAuth, async (c) => {
    const user = c.get('user');
    const today = resolveTodayIso(c.req.query('today'));
    const monthParam = c.req.query('month');
    const month = isValidMonthKey(monthParam) ? monthParam : today.slice(0, 7);
    const typeFilter = c.req.query('type');

    let query = `
      SELECT t.*, c.name AS category_name, c.icon AS category_icon
      FROM transactions t
      LEFT JOIN categories c ON c.id = t.category_id AND c.user_id = t.user_id
      WHERE t.user_id = ? AND t.date >= ? AND t.date <= ?
    `;
    const bindings: unknown[] = [user.id, `${month}-01`, `${month}-31`];

    if (typeFilter === 'pemasukan' || typeFilter === 'pengeluaran') {
      query += ` AND t.type = ?`;
      bindings.push(typeFilter);
    }
    query += ` ORDER BY t.date DESC, t.created_at DESC`;

    const res = await c.env.DB.prepare(query).bind(...bindings).all<TransactionRow>();
    return c.json({
      transactions: (res.results || []).map((row) => ({
        id: row.id,
        type: row.type,
        amount: row.amount,
        description: row.description,
        date: row.date,
        categoryId: row.category_id,
        categoryName: row.category_name || 'Lainnya',
        categoryIcon: row.category_icon || 'tag',
        createdAt: row.created_at,
      })),
    });
  });

  app.post('/api/transactions', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const today = resolveTodayIso(body?.today);
    const validation = validateTransactionInput({
      type: body?.type,
      amount: body?.amount,
      description: body?.description,
      date: body?.date || today,
      categoryId: body?.categoryId ?? null,
    });

    if (!validation.valid) {
      return c.json({ error: validation.errors[0], errors: validation.errors }, 400);
    }

    const { type, amount, description, categoryId } = validation.sanitized;
    const txDate = validation.sanitized.date || today;

    // Strict ownership check on category_id
    let verifiedCategoryId: string | null = null;
    if (categoryId) {
      const cat = await c.env.DB.prepare(
        `SELECT id, type FROM categories WHERE id = ? AND user_id = ?`
      )
        .bind(categoryId, user.id)
        .first<{ id: string; type: string }>();

      if (!cat) {
        return c.json({ error: 'Kategori tidak ditemukan atau bukan milik akun ini.' }, 400);
      }
      if (cat.type !== type) {
        return c.json({ error: 'Tipe kategori tidak cocok dengan tipe transaksi.' }, 400);
      }
      verifiedCategoryId = cat.id;
    }

    // Measure today's expense BEFORE insert (for Budget Heart threshold check)
    const prevTodayExpenseRow = await c.env.DB.prepare(
      `SELECT COALESCE(SUM(amount), 0) AS total
       FROM transactions
       WHERE user_id = ? AND date = ? AND type = 'pengeluaran'`
    )
      .bind(user.id, today)
      .first<{ total: number }>();

    const previousTodayExpense = Number(prevTodayExpenseRow?.total) || 0;

    const txId = crypto.randomUUID();
    await c.env.DB.prepare(
      `INSERT INTO transactions (id, user_id, category_id, type, amount, description, date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(txId, user.id, verifiedCategoryId, type, amount, description, txDate)
      .run();

    // If an expense was logged for today, clear No-Spend Day flag if it was previously set
    if (type === 'pengeluaran' && txDate === today) {
      await c.env.DB.prepare(
        `UPDATE daily_logs SET no_spend_day = 0 WHERE user_id = ? AND date = ?`
      )
        .bind(user.id, today)
        .run();
    }

    // Apply Duolingo Daily Check-In + First Log XP/Coins + Budget Heart evaluation
    const checkIn = applyDailyCheckIn(
      {
        streak: user.streak,
        streakFreezes: user.streak_freezes,
        lastActiveDate: user.last_active_date,
      },
      today
    );

    const earnedFirstLog = checkIn.event !== 'already-active-today';
    const xpDelta = earnedFirstLog ? XP_REWARDS.firstLogOfDay.xp : 0;
    const coinsDelta = earnedFirstLog ? XP_REWARDS.firstLogOfDay.coins : 0;

    let nextHearts = user.hearts;
    let lostHeart = false;
    if (type === 'pengeluaran' && txDate === today) {
      const heartEval = evaluateBudgetHeartPenalty({
        currentHearts: user.hearts,
        previousTodayExpense,
        newTodayExpense: previousTodayExpense + amount,
        dailyBudget: user.daily_budget,
      });
      nextHearts = heartEval.hearts;
      lostHeart = heartEval.lostHeart;
    }

    await c.env.DB.prepare(
      `UPDATE users
       SET streak = ?, streak_freezes = ?, last_active_date = ?,
           xp = xp + ?, coins = coins + ?, hearts = ?
       WHERE id = ?`
    )
      .bind(
        checkIn.streak,
        checkIn.streakFreezes,
        checkIn.lastActiveDate,
        xpDelta,
        coinsDelta,
        nextHearts,
        user.id
      )
      .run();

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json(
      {
        id: txId,
        feedback: {
          streakEvent: checkIn.event,
          freezeUsed: checkIn.freezeUsed,
          xpDelta,
          coinsDelta,
          lostHeart,
        },
        user: updatedUser ? serializeUser(updatedUser) : null,
      },
      201
    );
  });

  app.put('/api/transactions/:id', requireAuth, async (c) => {
    const user = c.get('user');
    const txId = c.req.param('id');

    const existing = await c.env.DB.prepare(
      `SELECT id FROM transactions WHERE id = ? AND user_id = ?`
    )
      .bind(txId, user.id)
      .first<{ id: string }>();

    if (!existing) {
      return c.json({ error: 'Transaksi tidak ditemukan.' }, 404);
    }

    const body = await c.req.json().catch(() => null);
    const today = resolveTodayIso(body?.today);
    const validation = validateTransactionInput({
      type: body?.type,
      amount: body?.amount,
      description: body?.description,
      date: body?.date,
      categoryId: body?.categoryId ?? null,
    });

    if (!validation.valid) {
      return c.json({ error: validation.errors[0], errors: validation.errors }, 400);
    }

    let verifiedCategoryId: string | null = null;
    if (validation.sanitized.categoryId) {
      const cat = await c.env.DB.prepare(
        `SELECT id, type FROM categories WHERE id = ? AND user_id = ?`
      )
        .bind(validation.sanitized.categoryId, user.id)
        .first<{ id: string; type: string }>();
      if (!cat) {
        return c.json({ error: 'Kategori tidak ditemukan.' }, 400);
      }
      if (cat.type !== validation.sanitized.type) {
        return c.json({ error: 'Tipe kategori tidak cocok dengan tipe transaksi.' }, 400);
      }
      verifiedCategoryId = cat.id;
    }

    await c.env.DB.prepare(
      `UPDATE transactions
       SET type = ?, amount = ?, description = ?, category_id = ?, date = COALESCE(?, date)
       WHERE id = ? AND user_id = ?`
    )
      .bind(
        validation.sanitized.type,
        validation.sanitized.amount,
        validation.sanitized.description,
        verifiedCategoryId,
        validation.sanitized.date,
        txId,
        user.id
      )
      .run();

    // If edited into an expense on today, clear No-Spend Day flag so state stays consistent
    const effectiveDate = validation.sanitized.date || today;
    if (validation.sanitized.type === 'pengeluaran' && effectiveDate === today) {
      await c.env.DB.prepare(
        `UPDATE daily_logs SET no_spend_day = 0 WHERE user_id = ? AND date = ?`
      )
        .bind(user.id, today)
        .run();
    }

    return c.json({ ok: true, id: txId });
  });

  app.delete('/api/transactions/:id', requireAuth, async (c) => {
    const user = c.get('user');
    const txId = c.req.param('id');

    const res = await c.env.DB.prepare(
      `DELETE FROM transactions WHERE id = ? AND user_id = ?`
    )
      .bind(txId, user.id)
      .run();

    if (!res.meta.changes) {
      return c.json({ error: 'Transaksi tidak ditemukan.' }, 404);
    }
    return c.json({ ok: true });
  });

  // ===========================================================================
  // CATEGORIES CRUD (STRICTLY SCOPED TO user_id)
  // ===========================================================================

  app.get('/api/categories', requireAuth, async (c) => {
    const user = c.get('user');
    const res = await c.env.DB.prepare(
      `SELECT * FROM categories WHERE user_id = ? ORDER BY type ASC, name ASC`
    )
      .bind(user.id)
      .all<CategoryRow>();

    return c.json({
      categories: (res.results || []).map((row) => ({
        id: row.id,
        name: row.name,
        type: row.type,
        icon: row.icon,
      })),
    });
  });

  app.post('/api/categories', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const name = String(body?.name ?? '').trim();
    const type = String(body?.type ?? '').trim().toLowerCase();
    const icon = String(body?.icon ?? 'tag').trim().slice(0, 32) || 'tag';

    if (name.length < 2 || name.length > 40) {
      return c.json({ error: 'Nama kategori harus 2–40 karakter.' }, 400);
    }
    if (!VALID_TYPES.includes(type as 'pemasukan' | 'pengeluaran')) {
      return c.json({ error: 'Tipe kategori harus "pemasukan" atau "pengeluaran".' }, 400);
    }

    const dup = await c.env.DB.prepare(
      `SELECT id FROM categories WHERE user_id = ? AND lower(name) = lower(?) AND type = ?`
    )
      .bind(user.id, name, type)
      .first<{ id: string }>();

    if (dup) {
      return c.json({ error: 'Kategori dengan nama dan tipe tersebut sudah ada.' }, 409);
    }

    const id = crypto.randomUUID();
    await c.env.DB.prepare(
      `INSERT INTO categories (id, user_id, name, type, icon) VALUES (?, ?, ?, ?, ?)`
    )
      .bind(id, user.id, name, type, icon)
      .run();

    return c.json({ category: { id, name, type, icon } }, 201);
  });

  app.put('/api/categories/:id', requireAuth, async (c) => {
    const user = c.get('user');
    const catId = c.req.param('id');
    const body = await c.req.json().catch(() => null);
    const name = String(body?.name ?? '').trim();
    const type = String(body?.type ?? '').trim().toLowerCase();
    const icon = String(body?.icon ?? 'tag').trim().slice(0, 32) || 'tag';

    if (name.length < 2 || name.length > 40) {
      return c.json({ error: 'Nama kategori harus 2–40 karakter.' }, 400);
    }
    if (!VALID_TYPES.includes(type as 'pemasukan' | 'pengeluaran')) {
      return c.json({ error: 'Tipe kategori harus "pemasukan" atau "pengeluaran".' }, 400);
    }

    const dup = await c.env.DB.prepare(
      `SELECT id FROM categories WHERE user_id = ? AND lower(name) = lower(?) AND type = ? AND id != ?`
    )
      .bind(user.id, name, type, catId)
      .first<{ id: string }>();

    if (dup) {
      return c.json({ error: 'Kategori dengan nama dan tipe tersebut sudah ada.' }, 409);
    }

    const res = await c.env.DB.prepare(
      `UPDATE categories SET name = ?, type = ?, icon = ? WHERE id = ? AND user_id = ?`
    )
      .bind(name, type, icon, catId, user.id)
      .run();

    if (!res.meta.changes) {
      return c.json({ error: 'Kategori tidak ditemukan.' }, 404);
    }
    return c.json({ category: { id: catId, name, type, icon } });
  });

  app.delete('/api/categories/:id', requireAuth, async (c) => {
    const user = c.get('user');
    const catId = c.req.param('id');

    const res = await c.env.DB.prepare(`DELETE FROM categories WHERE id = ? AND user_id = ?`)
      .bind(catId, user.id)
      .run();

    if (!res.meta.changes) {
      return c.json({ error: 'Kategori tidak ditemukan.' }, 404);
    }
    return c.json({ ok: true });
  });

  // ===========================================================================
  // DUOLINGO GAMIFICATION ROUTES (NO-SPEND DAY, QUEST CLAIMS, COIN SHOP)
  // ===========================================================================

  app.post('/api/gamification/no-spend', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => ({}));
    const today = resolveTodayIso(body?.today);

    const todayExpenseRow = await c.env.DB.prepare(
      `SELECT COALESCE(SUM(amount), 0) AS total
       FROM transactions
       WHERE user_id = ? AND date = ? AND type = 'pengeluaran'`
    )
      .bind(user.id, today)
      .first<{ total: number }>();

    if ((Number(todayExpenseRow?.total) || 0) > 0) {
      return c.json(
        { error: 'Sudah ada transaksi pengeluaran hari ini, tidak bisa menandai No-Spend Day.' },
        400
      );
    }

    const dailyLog = await getOrCreateDailyLog(c.env.DB, user.id, today);
    if (dailyLog.no_spend_day === 1) {
      return c.json({ error: 'No-Spend Day hari ini sudah tercatat.' }, 409);
    }

    await c.env.DB.prepare(`UPDATE daily_logs SET no_spend_day = 1 WHERE id = ? AND user_id = ?`)
      .bind(dailyLog.id, user.id)
      .run();

    const checkIn = applyDailyCheckIn(
      {
        streak: user.streak,
        streakFreezes: user.streak_freezes,
        lastActiveDate: user.last_active_date,
      },
      today
    );

    const restoredHeart = user.hearts < MAX_HEARTS;
    const nextHearts = Math.min(MAX_HEARTS, user.hearts + 1);

    await c.env.DB.prepare(
      `UPDATE users
       SET streak = ?, streak_freezes = ?, last_active_date = ?,
           xp = xp + ?, coins = coins + ?, hearts = ?
       WHERE id = ?`
    )
      .bind(
        checkIn.streak,
        checkIn.streakFreezes,
        checkIn.lastActiveDate,
        XP_REWARDS.noSpendDay.xp,
        XP_REWARDS.noSpendDay.coins,
        nextHearts,
        user.id
      )
      .run();

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json({
      ok: true,
      feedback: {
        streakEvent: checkIn.event,
        xpDelta: XP_REWARDS.noSpendDay.xp,
        coinsDelta: XP_REWARDS.noSpendDay.coins,
        restoredHeart,
      },
      user: updatedUser ? serializeUser(updatedUser) : null,
    });
  });

  app.post('/api/gamification/quests/claim', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const questId = String(body?.questId ?? '').trim();
    const today = resolveTodayIso(body?.today);

    if (!questId) {
      return c.json({ error: 'questId wajib diisi.' }, 400);
    }

    const dailyLog = await getOrCreateDailyLog(c.env.DB, user.id, today);
    const claimedIds = parseQuestClaims(dailyLog.quest_claims_json);

    const todayAgg = await c.env.DB.prepare(
      `SELECT COUNT(*) AS cnt,
              COALESCE(SUM(CASE WHEN type = 'pengeluaran' THEN amount ELSE 0 END), 0) AS expense
       FROM transactions
       WHERE user_id = ? AND date = ?`
    )
      .bind(user.id, today)
      .first<{ cnt: number; expense: number }>();

    const quests = evaluateDailyQuests({
      todayTxCount: Number(todayAgg?.cnt) || 0,
      todayExpense: Number(todayAgg?.expense) || 0,
      dailyBudget: user.daily_budget,
      noSpendDay: dailyLog.no_spend_day === 1,
      depositedToday: dailyLog.deposited_today === 1,
      claimedIds,
    });

    const targetQuest = quests.find((q) => q.id === questId);
    if (!targetQuest) {
      return c.json({ error: 'Misi tidak ditemukan.' }, 404);
    }
    if (!targetQuest.completed) {
      return c.json({ error: 'Misi belum selesai untuk diklaim.' }, 400);
    }
    if (targetQuest.claimed) {
      return c.json({ error: 'Hadiah misi ini sudah diklaim hari ini.' }, 409);
    }

    const nextClaims = [...claimedIds, questId];
    await c.env.DB.batch([
      c.env.DB.prepare(
        `UPDATE daily_logs SET quest_claims_json = ? WHERE id = ? AND user_id = ?`
      ).bind(JSON.stringify(nextClaims), dailyLog.id, user.id),
      c.env.DB.prepare(`UPDATE users SET xp = xp + ?, coins = coins + ? WHERE id = ?`).bind(
        targetQuest.rewardXp,
        targetQuest.rewardCoins,
        user.id
      ),
    ]);

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json({
      ok: true,
      rewardXp: targetQuest.rewardXp,
      rewardCoins: targetQuest.rewardCoins,
      user: updatedUser ? serializeUser(updatedUser) : null,
    });
  });

  app.post('/api/gamification/shop/buy', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const itemId = String(body?.itemId ?? '').trim();

    const result = purchaseShopItem(
      { coins: user.coins, hearts: user.hearts, streakFreezes: user.streak_freezes },
      itemId
    );

    if (!result.ok) {
      return c.json({ error: result.error }, 400);
    }

    await c.env.DB.prepare(
      `UPDATE users SET coins = ?, hearts = ?, streak_freezes = ? WHERE id = ?`
    )
      .bind(result.coins, result.hearts, result.streakFreezes, user.id)
      .run();

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json({ ok: true, user: updatedUser ? serializeUser(updatedUser) : null });
  });

  // ===========================================================================
  // SAVINGS GOALS (CELENGAN TARGET)
  // ===========================================================================

  app.get('/api/goals', requireAuth, async (c) => {
    const user = c.get('user');
    const res = await c.env.DB.prepare(
      `SELECT * FROM savings_goals WHERE user_id = ? ORDER BY created_at DESC`
    )
      .bind(user.id)
      .all<SavingsGoalRow>();

    return c.json({
      goals: (res.results || []).map((g) => ({
        id: g.id,
        title: g.title,
        targetAmount: g.target_amount,
        currentAmount: g.current_amount,
        progressPercent:
          g.target_amount > 0
            ? Math.min(100, Math.round((g.current_amount / g.target_amount) * 100))
            : 0,
        completed: g.current_amount >= g.target_amount,
      })),
    });
  });

  app.post('/api/goals', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const title = String(body?.title ?? '').trim();
    const targetAmount = Math.round(Number(body?.targetAmount));
    const currentAmount = Math.max(0, Math.round(Number(body?.currentAmount) || 0));

    if (title.length < 2 || title.length > 60) {
      return c.json({ error: 'Nama target tabungan harus 2–60 karakter.' }, 400);
    }
    if (!Number.isFinite(targetAmount) || targetAmount < 1000) {
      return c.json({ error: 'Target nominal minimal Rp 1.000.' }, 400);
    }

    const id = crypto.randomUUID();
    await c.env.DB.prepare(
      `INSERT INTO savings_goals (id, user_id, title, target_amount, current_amount)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(id, user.id, title, targetAmount, currentAmount)
      .run();

    return c.json(
      {
        goal: {
          id,
          title,
          targetAmount,
          currentAmount,
          progressPercent: Math.min(100, Math.round((currentAmount / targetAmount) * 100)),
          completed: currentAmount >= targetAmount,
        },
      },
      201
    );
  });

  app.post('/api/goals/:id/deposit', requireAuth, async (c) => {
    const user = c.get('user');
    const goalId = c.req.param('id');
    const body = await c.req.json().catch(() => null);
    const amount = Math.round(Number(body?.amount));
    const today = resolveTodayIso(body?.today);

    if (!Number.isFinite(amount) || amount < 1000) {
      return c.json({ error: 'Nominal setoran celengan minimal Rp 1.000.' }, 400);
    }

    const goal = await c.env.DB.prepare(
      `SELECT * FROM savings_goals WHERE id = ? AND user_id = ?`
    )
      .bind(goalId, user.id)
      .first<SavingsGoalRow>();

    if (!goal) {
      return c.json({ error: 'Celengan target tidak ditemukan.' }, 404);
    }

    const dailyLog = await getOrCreateDailyLog(c.env.DB, user.id, today);
    const firstDepositToday = dailyLog.deposited_today === 0;
    const xpDelta = firstDepositToday ? XP_REWARDS.savingsDeposit.xp : 0;
    const coinsDelta = firstDepositToday ? XP_REWARDS.savingsDeposit.coins : 0;

    await c.env.DB.batch([
      c.env.DB.prepare(
        `UPDATE savings_goals SET current_amount = current_amount + ? WHERE id = ? AND user_id = ?`
      ).bind(amount, goalId, user.id),
      c.env.DB.prepare(
        `UPDATE daily_logs SET deposited_today = 1 WHERE id = ? AND user_id = ?`
      ).bind(dailyLog.id, user.id),
      c.env.DB.prepare(`UPDATE users SET xp = xp + ?, coins = coins + ? WHERE id = ?`).bind(
        xpDelta,
        coinsDelta,
        user.id
      ),
    ]);

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json({
      ok: true,
      currentAmount: goal.current_amount + amount,
      xpDelta,
      coinsDelta,
      user: updatedUser ? serializeUser(updatedUser) : null,
    });
  });

  app.delete('/api/goals/:id', requireAuth, async (c) => {
    const user = c.get('user');
    const goalId = c.req.param('id');

    const res = await c.env.DB.prepare(`DELETE FROM savings_goals WHERE id = ? AND user_id = ?`)
      .bind(goalId, user.id)
      .run();

    if (!res.meta.changes) {
      return c.json({ error: 'Celengan target tidak ditemukan.' }, 404);
    }
    return c.json({ ok: true });
  });

  // ===========================================================================
  // PROFILE SETTINGS & DATA RESET
  // ===========================================================================

  app.patch('/api/profile/settings', requireAuth, async (c) => {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const nextName =
      typeof body?.name === 'string' && body.name.trim().length >= 2
        ? body.name.trim().slice(0, 60)
        : user.name;
    const budgetRaw = Number(body?.dailyBudget);
    const nextBudget =
      Number.isFinite(budgetRaw) && budgetRaw >= 1000
        ? Math.round(budgetRaw)
        : user.daily_budget;

    await c.env.DB.prepare(`UPDATE users SET name = ?, daily_budget = ? WHERE id = ?`)
      .bind(nextName, nextBudget, user.id)
      .run();

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json({ user: updatedUser ? serializeUser(updatedUser) : null });
  });

  app.post('/api/data/reset', requireAuth, async (c) => {
    const user = c.get('user');
    await c.env.DB.batch([
      c.env.DB.prepare(`DELETE FROM transactions WHERE user_id = ?`).bind(user.id),
      c.env.DB.prepare(`DELETE FROM daily_logs WHERE user_id = ?`).bind(user.id),
      c.env.DB.prepare(`DELETE FROM savings_goals WHERE user_id = ?`).bind(user.id),
      c.env.DB.prepare(`DELETE FROM categories WHERE user_id = ?`).bind(user.id),
      c.env.DB.prepare(
        `UPDATE users SET xp = 0, coins = 20, hearts = ?, streak = 0, streak_freezes = 0, last_active_date = NULL WHERE id = ?`
      ).bind(MAX_HEARTS, user.id),
    ]);
    await seedDefaultCategories(c.env.DB, user.id);

    const updatedUser = await c.env.DB.prepare(`SELECT * FROM users WHERE id = ?`)
      .bind(user.id)
      .first<UserRow>();

    return c.json({ ok: true, user: updatedUser ? serializeUser(updatedUser) : null });
  });

  // Unknown API route -> crisp 404 JSON
  app.all('/api/*', (c) => c.json({ error: 'Endpoint tidak ditemukan.' }, 404));

  // Static SPA fallback via Workers Static Assets
  app.all('*', (c) => {
    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.text('SmartSpend API is running.', 200);
  });

  return app;
}

const app = createApp();
export default app;
