import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDailyCheckIn,
  buildSevenDayStrip,
  evaluateBadges,
  evaluateBudgetHeartPenalty,
  evaluateDailyQuests,
  getLevelInfo,
  purchaseShopItem,
} from '../lib/gamification.mjs';

test('applyDailyCheckIn starts, extends, uses Streak Freeze on 1 missed day, and resets otherwise', () => {
  const started = applyDailyCheckIn({ streak: 0, streakFreezes: 0, lastActiveDate: null }, '2026-12-10');
  assert.equal(started.streak, 1);
  assert.equal(started.event, 'started');

  const extended = applyDailyCheckIn({ streak: 5, streakFreezes: 1, lastActiveDate: '2026-12-13' }, '2026-12-14');
  assert.equal(extended.streak, 6);
  assert.equal(extended.event, 'extended');

  const frozen = applyDailyCheckIn({ streak: 6, streakFreezes: 1, lastActiveDate: '2026-12-12' }, '2026-12-14');
  assert.equal(frozen.streak, 7);
  assert.equal(frozen.streakFreezes, 0);
  assert.equal(frozen.freezeUsed, true);
  assert.equal(frozen.event, 'saved-by-freeze');

  const reset = applyDailyCheckIn({ streak: 10, streakFreezes: 0, lastActiveDate: '2026-12-10' }, '2026-12-14');
  assert.equal(reset.streak, 1);
  assert.equal(reset.event, 'reset');
});

test('evaluateBudgetHeartPenalty deducts 1 heart only when crossing daily budget threshold', () => {
  const safe = evaluateBudgetHeartPenalty({
    currentHearts: 5,
    previousTodayExpense: 40000,
    newTodayExpense: 95000,
    dailyBudget: 100000,
  });
  assert.equal(safe.hearts, 5);
  assert.equal(safe.lostHeart, false);

  const crossed = evaluateBudgetHeartPenalty({
    currentHearts: 5,
    previousTodayExpense: 95000,
    newTodayExpense: 120000,
    dailyBudget: 100000,
  });
  assert.equal(crossed.hearts, 4);
  assert.equal(crossed.lostHeart, true);

  // Already over budget earlier today -> do not punish repeatedly on every small follow-up log
  const alreadyOver = evaluateBudgetHeartPenalty({
    currentHearts: 4,
    previousTodayExpense: 120000,
    newTodayExpense: 130000,
    dailyBudget: 100000,
  });
  assert.equal(alreadyOver.hearts, 4);
  assert.equal(alreadyOver.lostHeart, false);
});

test('evaluateDailyQuests, purchaseShopItem, level curve, strip, and badges work consistently', () => {
  const quests = evaluateDailyQuests({
    todayTxCount: 1,
    todayExpense: 45000,
    dailyBudget: 100000,
    noSpendDay: false,
    depositedToday: true,
    claimedIds: ['quest-daily-checkin'],
  });
  assert.equal(quests.length, 3);
  assert.equal(quests[0].claimed, true);
  assert.equal(quests[1].completed, true);
  assert.equal(quests[2].completed, true);

  const boughtFreeze = purchaseShopItem({ coins: 60, hearts: 5, streakFreezes: 0 }, 'streak-freeze');
  assert.equal(boughtFreeze.ok, true);
  assert.equal(boughtFreeze.coins, 10);
  assert.equal(boughtFreeze.streakFreezes, 1);

  const noCoins = purchaseShopItem({ coins: 10, hearts: 3, streakFreezes: 0 }, 'heart-refill');
  assert.equal(noCoins.ok, false);

  const lvl = getLevelInfo(350);
  assert.equal(lvl.level, 3);
  assert.equal(lvl.currentLevelXp, 50);

  const strip = buildSevenDayStrip('2026-12-14', ['2026-12-13', '2026-12-14']);
  assert.equal(strip.length, 7);
  assert.equal(strip[6].isToday, true);
  assert.equal(strip[6].active, true);

  const badges = evaluateBadges({
    streak: 7,
    totalTransactions: 8,
    noSpendCount: 3,
    hearts: 5,
    completedGoalsCount: 1,
  });
  assert.ok(badges.every((b) => b.unlocked));
});
