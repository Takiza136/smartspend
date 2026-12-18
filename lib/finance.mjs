/**
 * SmartSpend Core Finance Engine (Zero-Dependency ES Module)
 * Dipakai bersama oleh Cloudflare Worker API, Frontend React, dan Node Unit Tests.
 */

export const VALID_TYPES = ['pemasukan', 'pengeluaran'];
export const MIN_AMOUNT = 100;
export const DEFAULT_DAILY_BUDGET = 100000;

export const DEFAULT_CATEGORIES = [
  { name: 'Gaji / Uang Saku', type: 'pemasukan', icon: 'wallet' },
  { name: 'Bonus / Freelance', type: 'pemasukan', icon: 'sparkles' },
  { name: 'Makan & Minum', type: 'pengeluaran', icon: 'utensils' },
  { name: 'Transportasi', type: 'pengeluaran', icon: 'car' },
  { name: 'Belanja & Kebutuhan', type: 'pengeluaran', icon: 'shopping-bag' },
  { name: 'Hiburan & Jajan', type: 'pengeluaran', icon: 'coffee' },
  { name: 'Tagihan & Kampus', type: 'pengeluaran', icon: 'receipt' },
];

/**
 * Format nominal Rupiah Indonesia (mis. 150000 -> "Rp 150.000", -50000 -> "-Rp 50.000").
 */
export function formatRupiah(amount) {
  const num = Math.round(Number(amount) || 0);
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  const formatted = String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${formatted}`;
}

export function isValidCalendarIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/**
 * Validasi payload transaksi (meneruskan aturan ketat Form Request Laravel: min Rp 100).
 */
export function validateTransactionInput(input) {
  const errors = [];
  const type = String(input?.type || '').trim().toLowerCase();
  const amount = Number(input?.amount);
  const description = String(input?.description ?? '').trim();
  const date = String(input?.date || '').trim();

  if (!VALID_TYPES.includes(type)) {
    errors.push('Tipe transaksi harus "pemasukan" atau "pengeluaran".');
  }
  if (!Number.isInteger(amount) || amount < MIN_AMOUNT) {
    errors.push(`Nominal harus berupa angka bulat minimal Rp ${MIN_AMOUNT}.`);
  }
  if (amount > 1_000_000_000_000) {
    errors.push('Nominal melebihi batas maksimum yang diizinkan.');
  }
  if (description.length > 255) {
    errors.push('Keterangan maksimal 255 karakter.');
  }
  if (date && !isValidCalendarIsoDate(date)) {
    errors.push('Format tanggal tidak valid (gunakan tanggal kalender YYYY-MM-DD).');
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      type,
      amount: Math.round(amount || 0),
      description,
      date: date || null,
      categoryId: input?.categoryId ?? null,
    },
  };
}

/**
 * Ambil tanggal YYYY-MM-DD offset relatif terhadap tanggal ISO dasar (UTC-safe).
 */
export function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Jumlah hari dalam bulan dari YYYY-MM.
 */
export function getDaysInMonth(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/**
 * Ringkasan lengkap kas harian & bulanan, Safe-to-Spend, Bar Chart harian, dan Doughnut Breakdown.
 */
export function computeDashboardSummary(transactions, options = {}) {
  const today = options.today || new Date().toISOString().slice(0, 10);
  const yesterday = shiftIsoDate(today, -1);
  const monthKey = options.month || today.slice(0, 7); // YYYY-MM
  const dailyBudget = Math.max(1000, Math.round(Number(options.dailyBudget) || DEFAULT_DAILY_BUDGET));

  const allTransactions = Array.isArray(transactions) ? transactions : [];
  const monthTransactions = allTransactions.filter(
    (tx) => typeof tx?.date === 'string' && tx.date.startsWith(monthKey)
  );

  let pemasukanHariIni = 0;
  let pengeluaranHariIni = 0;
  let pemasukanKemarin = 0;
  let pengeluaranKemarin = 0;
  let pemasukanBulanIni = 0;
  let pengeluaranBulanIni = 0;

  const daysInMonth = getDaysInMonth(monthKey);
  const dailySeries = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    date: `${monthKey}-${String(i + 1).padStart(2, '0')}`,
    pemasukan: 0,
    pengeluaran: 0,
  }));

  const categoryTotalsMap = new Map();

  // Compute today & yesterday totals across ALL provided transactions so switching month
  // in History/Profile never zeroes out HomeTab's Safe-to-Spend or Daily Quests!
  for (const tx of allTransactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'pemasukan') {
      if (tx.date === today) pemasukanHariIni += amount;
      if (tx.date === yesterday) pemasukanKemarin += amount;
    } else if (tx.type === 'pengeluaran') {
      if (tx.date === today) pengeluaranHariIni += amount;
      if (tx.date === yesterday) pengeluaranKemarin += amount;
    }
  }

  for (const tx of monthTransactions) {
    const amount = Number(tx.amount) || 0;
    const isIncome = tx.type === 'pemasukan';
    const dayIdx = Number(tx.date.slice(8, 10)) - 1;

    if (isIncome) {
      pemasukanBulanIni += amount;
      if (dayIdx >= 0 && dayIdx < daysInMonth) dailySeries[dayIdx].pemasukan += amount;
    } else if (tx.type === 'pengeluaran') {
      pengeluaranBulanIni += amount;
      if (dayIdx >= 0 && dayIdx < daysInMonth) dailySeries[dayIdx].pengeluaran += amount;

      const catName = tx.categoryName || 'Lainnya';
      categoryTotalsMap.set(catName, (categoryTotalsMap.get(catName) || 0) + amount);
    }
  }

  const saldoHariIni = pemasukanHariIni - pengeluaranHariIni;
  const saldoKemarin = pemasukanKemarin - pengeluaranKemarin;
  const totalSaldoAkhir = pemasukanBulanIni - pengeluaranBulanIni;

  const sisaBudgetHarian = dailyBudget - pengeluaranHariIni;
  const rasioBudgetHarian = Number((pengeluaranHariIni / dailyBudget).toFixed(4));
  const isOverDailyBudget = pengeluaranHariIni > dailyBudget;

  const expenseByCategory = Array.from(categoryTotalsMap.entries())
    .map(([name, total]) => ({
      name,
      total,
      percentage:
        pengeluaranBulanIni > 0 ? Math.round((total / pengeluaranBulanIni) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    today,
    yesterday,
    month: monthKey,
    dailyBudget,
    pemasukanHariIni,
    pengeluaranHariIni,
    saldoHariIni,
    pemasukanKemarin,
    pengeluaranKemarin,
    saldoKemarin,
    pemasukanBulanIni,
    pengeluaranBulanIni,
    totalSaldoAkhir,
    sisaBudgetHarian,
    rasioBudgetHarian,
    isOverDailyBudget,
    dailySeries,
    expenseByCategory,
    transactionCount: monthTransactions.length,
  };
}
