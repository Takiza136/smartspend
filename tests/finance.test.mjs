import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardSummary,
  formatRupiah,
  shiftIsoDate,
  validateTransactionInput,
} from '../lib/finance.mjs';

test('formatRupiah formats positive, zero, and negative Indonesian currency cleanly', () => {
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(1500000), 'Rp 1.500.000');
  assert.equal(formatRupiah(-75000), '-Rp 75.000');
});

test('validateTransactionInput enforces min Rp 100 and valid transaction types', () => {
  const badLow = validateTransactionInput({ type: 'pengeluaran', amount: 50, description: 'Tes' });
  assert.equal(badLow.valid, false);

  const badType = validateTransactionInput({ type: 'hutang', amount: 10000 });
  assert.equal(badType.valid, false);

  const ok = validateTransactionInput({
    type: 'pemasukan',
    amount: 250000,
    description: 'Freelance web',
    date: '2026-12-14',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized.amount, 250000);
});

test('computeDashboardSummary aggregates daily, monthly, safe-to-spend, and category totals', () => {
  const summary = computeDashboardSummary(
    [
      { type: 'pemasukan', amount: 1000000, date: '2026-12-14', categoryName: 'Gaji' },
      { type: 'pengeluaran', amount: 45000, date: '2026-12-14', categoryName: 'Makan & Minum' },
      { type: 'pengeluaran', amount: 25000, date: '2026-12-14', categoryName: 'Transportasi' },
      { type: 'pengeluaran', amount: 80000, date: '2026-12-13', categoryName: 'Makan & Minum' },
    ],
    { today: '2026-12-14', dailyBudget: 100000 }
  );

  assert.equal(summary.pemasukanHariIni, 1000000);
  assert.equal(summary.pengeluaranHariIni, 70000);
  assert.equal(summary.saldoHariIni, 930000);
  assert.equal(summary.saldoKemarin, -80000);
  assert.equal(summary.totalSaldoAkhir, 850000);
  assert.equal(summary.sisaBudgetHarian, 30000);
  assert.equal(summary.isOverDailyBudget, false);
  assert.equal(summary.expenseByCategory[0].name, 'Makan & Minum');
  assert.equal(summary.expenseByCategory[0].total, 125000);
  assert.equal(summary.dailySeries.length, 31);
  assert.equal(shiftIsoDate('2026-12-14', -1), '2026-12-13');
});

test('validateTransactionInput rejects impossible calendar dates and non-integer/negative amounts', () => {
  assert.equal(
    validateTransactionInput({ type: 'pengeluaran', amount: 15000, date: '2026-02-31' }).valid,
    false
  );
  assert.equal(
    validateTransactionInput({ type: 'pengeluaran', amount: 15000, date: '2026-13-01' }).valid,
    false
  );
  assert.equal(
    validateTransactionInput({ type: 'pengeluaran', amount: -25000, date: '2026-12-18' }).valid,
    false
  );
  assert.equal(
    validateTransactionInput({ type: 'pengeluaran', amount: 12500.5, date: '2026-12-18' }).valid,
    false
  );
});

test('computeDashboardSummary preserves today/yesterday totals when viewing a different month', () => {
  const summary = computeDashboardSummary(
    [
      { type: 'pengeluaran', amount: 30000, date: '2026-12-18', categoryName: 'Makan & Minum' },
      { type: 'pengeluaran', amount: 20000, date: '2026-12-17', categoryName: 'Transportasi' },
      { type: 'pemasukan', amount: 500000, date: '2026-11-10', categoryName: 'Gaji' },
    ],
    { today: '2026-12-18', month: '2026-11', dailyBudget: 100000 }
  );

  // Selected month (Nov) shows November totals
  assert.equal(summary.pemasukanBulanIni, 500000);
  assert.equal(summary.pengeluaranBulanIni, 0);
  // Today/yesterday remain accurate for HomeTab Safe-to-Spend & Quests!
  assert.equal(summary.pengeluaranHariIni, 30000);
  assert.equal(summary.pengeluaranKemarin, 20000);
  assert.equal(summary.sisaBudgetHarian, 70000);
});
