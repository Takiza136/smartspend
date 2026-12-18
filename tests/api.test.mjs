import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../worker/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIGRATION_SQL = fs.readFileSync(
  path.resolve(__dirname, '../migrations/0001_init.sql'),
  'utf8'
);

/**
 * Minimal Cloudflare D1 adapter backed by real Node 22 SQLite (in-memory),
 * exercising actual SQL queries, FOREIGN KEY constraints, and CHECK constraints.
 */
function createInMemoryD1() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(MIGRATION_SQL);

  function createStatement(sql, params = []) {
    return {
      _sql: sql,
      _params: params,
      bind(...nextParams) {
        return createStatement(sql, nextParams);
      },
      async first() {
        const stmt = sqlite.prepare(sql);
        const row = stmt.get(...params);
        return row === undefined ? null : { ...row };
      },
      async all() {
        const stmt = sqlite.prepare(sql);
        const rows = stmt.all(...params).map((r) => ({ ...r }));
        return { success: true, results: rows, meta: {} };
      },
      async run() {
        const stmt = sqlite.prepare(sql);
        const info = stmt.run(...params);
        return {
          success: true,
          results: [],
          meta: { changes: Number(info.changes) || 0 },
        };
      },
    };
  }

  return {
    prepare(sql) {
      return createStatement(sql);
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of statements) {
          results.push(await stmt.run());
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

function extractCookiePair(res) {
  const setCookie = res.headers.get('set-cookie') || '';
  const match = setCookie.match(/smartspend_session=([^;]+)/);
  return match ? `smartspend_session=${match[1]}` : '';
}

async function reqJson(app, env, urlPath, { method = 'GET', body, cookie } = {}) {
  const headers = new Headers();
  if (body !== undefined) headers.set('content-type', 'application/json');
  if (cookie) headers.set('cookie', cookie);

  const req = new Request(`https://smartspend.takiza.workers.dev${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const res = await app.fetch(req, env);
  const data = await res.json().catch(() => null);
  return { res, data };
}

test('Auth register/login sets HttpOnly Secure SameSite cookie, rejects unauthenticated, and isolates users', async () => {
  const app = createApp();
  const env = { DB: createInMemoryD1() };

  // Health check
  const health = await reqJson(app, env, '/api/health');
  assert.equal(health.res.status, 200);
  assert.equal(health.data.ok, true);
  assert.equal(health.res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.res.headers.get('x-frame-options'), 'DENY');

  // Unauthenticated access blocked
  const unauth = await reqJson(app, env, '/api/bootstrap');
  assert.equal(unauth.res.status, 401);

  // Register User A
  const regA = await reqJson(app, env, '/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Taqiyuddin',
      email: 'userA@example.com',
      password: 'PasswordKuat123!',
      dailyBudget: 100000,
    },
  });
  assert.equal(regA.res.status, 201);
  assert.equal(regA.data.user.email, 'usera@example.com');
  assert.equal(regA.data.user.hearts, 5);

  const rawSetCookie = regA.res.headers.get('set-cookie') || '';
  assert.match(rawSetCookie, /HttpOnly/i);
  assert.match(rawSetCookie, /Secure/i);
  assert.match(rawSetCookie, /SameSite=Lax/i);
  const cookieA = extractCookiePair(regA.res);
  assert.ok(cookieA.startsWith('smartspend_session='));

  // Reject wrong password on login
  const badLogin = await reqJson(app, env, '/api/auth/login', {
    method: 'POST',
    body: { email: 'userA@example.com', password: 'WrongPassword123!' },
  });
  assert.equal(badLogin.res.status, 401);

  // Bootstrap User A has default categories seeded
  const bootA = await reqJson(app, env, '/api/bootstrap?today=2026-12-15&month=2026-12', {
    cookie: cookieA,
  });
  assert.equal(bootA.res.status, 200);
  assert.ok(bootA.data.categories.length >= 7);
  const foodCat = bootA.data.categories.find((c) => c.type === 'pengeluaran');

  // User A creates an expense -> streak becomes 1, gains first-log XP/coins
  const txA = await reqJson(app, env, '/api/transactions', {
    method: 'POST',
    cookie: cookieA,
    body: {
      type: 'pengeluaran',
      amount: 40000,
      description: 'Makan siang kampus',
      categoryId: foodCat.id,
      date: '2026-12-15',
      today: '2026-12-15',
    },
  });
  assert.equal(txA.res.status, 201);
  assert.equal(txA.data.user.streak, 1);
  assert.equal(txA.data.feedback.xpDelta, 15);
  assert.equal(txA.data.feedback.lostHeart, false);

  // Register User B -> verify strict ownership isolation
  const regB = await reqJson(app, env, '/api/auth/register', {
    method: 'POST',
    body: {
      name: 'User Lain',
      email: 'userB@example.com',
      password: 'PasswordLain123!',
    },
  });
  assert.equal(regB.res.status, 201);
  const cookieB = extractCookiePair(regB.res);

  // User B CANNOT delete or update User A's transaction or use User A's category
  const delByB = await reqJson(app, env, `/api/transactions/${txA.data.id}`, {
    method: 'DELETE',
    cookie: cookieB,
  });
  assert.equal(delByB.res.status, 404);

  const stealCat = await reqJson(app, env, '/api/transactions', {
    method: 'POST',
    cookie: cookieB,
    body: {
      type: 'pengeluaran',
      amount: 15000,
      description: 'Coba pakai kategori orang lain',
      categoryId: foodCat.id,
      today: '2026-12-15',
    },
  });
  assert.equal(stealCat.res.status, 400);
});

test('Duolingo gamification API: overspend loses 1 heart, quest claim prevents double-claim, shop & goals work', async () => {
  const app = createApp();
  const env = { DB: createInMemoryD1() };

  const reg = await reqJson(app, env, '/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Dzaky',
      email: 'dzaky@example.com',
      password: 'PasswordKuat123!',
      dailyBudget: 50000,
    },
  });
  const cookie = extractCookiePair(reg.res);

  // 1. Mark No-Spend Day first (+40 XP, +25 Coins, streak 1)
  const noSpend = await reqJson(app, env, '/api/gamification/no-spend', {
    method: 'POST',
    cookie,
    body: { today: '2026-12-15' },
  });
  assert.equal(noSpend.res.status, 200);
  assert.equal(noSpend.data.user.streak, 1);
  assert.equal(noSpend.data.user.xp, 40);
  assert.equal(noSpend.data.user.coins, 45); // 20 starter + 25

  // Duplicate No-Spend Day rejected
  const noSpendDup = await reqJson(app, env, '/api/gamification/no-spend', {
    method: 'POST',
    cookie,
    body: { today: '2026-12-15' },
  });
  assert.equal(noSpendDup.res.status, 409);

  // 2. Claim quest-daily-checkin (+20 XP, +15 Coins -> 60 coins total)
  const claim = await reqJson(app, env, '/api/gamification/quests/claim', {
    method: 'POST',
    cookie,
    body: { questId: 'quest-daily-checkin', today: '2026-12-15' },
  });
  assert.equal(claim.res.status, 200);
  assert.equal(claim.data.user.coins, 60);

  // Double-claim blocked
  const doubleClaim = await reqJson(app, env, '/api/gamification/quests/claim', {
    method: 'POST',
    cookie,
    body: { questId: 'quest-daily-checkin', today: '2026-12-15' },
  });
  assert.equal(doubleClaim.res.status, 409);

  // 3. Buy Streak Freeze (50 coins -> 10 coins left, 1 freeze)
  const buyFreeze = await reqJson(app, env, '/api/gamification/shop/buy', {
    method: 'POST',
    cookie,
    body: { itemId: 'streak-freeze' },
  });
  assert.equal(buyFreeze.res.status, 200);
  assert.equal(buyFreeze.data.user.streakFreezes, 1);
  assert.equal(buyFreeze.data.user.coins, 10);

  // 4. Overspend crosses Rp 50.000 daily budget -> loses 1 Budget Heart (5 -> 4)
  const overspend = await reqJson(app, env, '/api/transactions', {
    method: 'POST',
    cookie,
    body: {
      type: 'pengeluaran',
      amount: 75000,
      description: 'Traktir kopi',
      date: '2026-12-15',
      today: '2026-12-15',
    },
  });
  assert.equal(overspend.res.status, 201);
  assert.equal(overspend.data.feedback.lostHeart, true);
  assert.equal(overspend.data.user.hearts, 4);

  // 5. Create Savings Goal + Deposit awards XP/Coins
  const goal = await reqJson(app, env, '/api/goals', {
    method: 'POST',
    cookie,
    body: { title: 'Monitor 27 inch', targetAmount: 2000000 },
  });
  assert.equal(goal.res.status, 201);

  const deposit = await reqJson(app, env, `/api/goals/${goal.data.goal.id}/deposit`, {
    method: 'POST',
    cookie,
    body: { amount: 200000, today: '2026-12-15' },
  });
  assert.equal(deposit.res.status, 200);
  assert.equal(deposit.data.currentAmount, 200000);
  assert.equal(deposit.data.xpDelta, 25);

  // 6. Logout invalidates session token in D1
  const logout = await reqJson(app, env, '/api/auth/logout', {
    method: 'POST',
    cookie,
  });
  assert.equal(logout.res.status, 200);

  const afterLogout = await reqJson(app, env, '/api/auth/me', { cookie });
  assert.equal(afterLogout.res.status, 401);
});

test('API regression: cross-month bootstrap keeps today metrics, duplicate category rename returns 409, and mismatched category type returns 400', async () => {
  const app = createApp();
  const env = { DB: createInMemoryD1() };

  const reg = await reqJson(app, env, '/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Audit User',
      email: 'audit@example.com',
      password: 'PasswordKuat123!',
      dailyBudget: 100000,
    },
  });
  const cookie = extractCookiePair(reg.res);

  const bootDec = await reqJson(app, env, '/api/bootstrap?today=2026-12-18&month=2026-12', {
    cookie,
  });
  const incomeCat = bootDec.data.categories.find((c) => c.type === 'pemasukan');
  const expenseCats = bootDec.data.categories.filter((c) => c.type === 'pengeluaran');

  // 1. Mismatched category type rejected with 400
  const badCatTx = await reqJson(app, env, '/api/transactions', {
    method: 'POST',
    cookie,
    body: {
      type: 'pengeluaran',
      amount: 15000,
      description: 'Kategori salah tipe',
      categoryId: incomeCat.id,
      date: '2026-12-18',
      today: '2026-12-18',
    },
  });
  assert.equal(badCatTx.res.status, 400);

  // 2. Duplicate category rename returns clean 409 (not 500)
  const dupRename = await reqJson(app, env, `/api/categories/${expenseCats[0].id}`, {
    method: 'PUT',
    cookie,
    body: { name: expenseCats[1].name, type: 'pengeluaran' },
  });
  assert.equal(dupRename.res.status, 409);

  // 3. Log an expense today, then query bootstrap for PREVIOUS month (2026-11)
  const txToday = await reqJson(app, env, '/api/transactions', {
    method: 'POST',
    cookie,
    body: {
      type: 'pengeluaran',
      amount: 25000,
      description: 'Makan siang',
      categoryId: expenseCats[0].id,
      date: '2026-12-18',
      today: '2026-12-18',
    },
  });
  assert.equal(txToday.res.status, 201);

  const bootNov = await reqJson(app, env, '/api/bootstrap?today=2026-12-18&month=2026-11', {
    cookie,
  });
  assert.equal(bootNov.res.status, 200);
  assert.equal(bootNov.data.transactions.length, 0);
  assert.equal(bootNov.data.todayTransactions.length, 1);
  assert.equal(bootNov.data.summary.pengeluaranHariIni, 25000);
  assert.equal(bootNov.data.summary.sisaBudgetHarian, 75000);
  assert.equal(bootNov.data.quests[0].completed, true);
});
