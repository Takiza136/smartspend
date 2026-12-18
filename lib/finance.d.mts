export type TransactionType = 'pemasukan' | 'pengeluaran';

export interface DefaultCategory {
  name: string;
  type: TransactionType;
  icon: string;
}

export interface TransactionRecord {
  id?: string;
  type: TransactionType;
  amount: number;
  description?: string;
  date: string;
  categoryId?: string | null;
  categoryName?: string | null;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  sanitized: {
    type: TransactionType;
    amount: number;
    description: string;
    date: string | null;
    categoryId: string | null;
  };
}

export interface DailySeriesPoint {
  day: number;
  date: string;
  pemasukan: number;
  pengeluaran: number;
}

export interface CategoryBreakdownItem {
  name: string;
  total: number;
  percentage: number;
}

export interface DashboardSummary {
  today: string;
  yesterday: string;
  month: string;
  dailyBudget: number;
  pemasukanHariIni: number;
  pengeluaranHariIni: number;
  saldoHariIni: number;
  pemasukanKemarin: number;
  pengeluaranKemarin: number;
  saldoKemarin: number;
  pemasukanBulanIni: number;
  pengeluaranBulanIni: number;
  totalSaldoAkhir: number;
  sisaBudgetHarian: number;
  rasioBudgetHarian: number;
  isOverDailyBudget: boolean;
  dailySeries: DailySeriesPoint[];
  expenseByCategory: CategoryBreakdownItem[];
  transactionCount: number;
}

export const VALID_TYPES: TransactionType[];
export const MIN_AMOUNT: number;
export const DEFAULT_DAILY_BUDGET: number;
export const DEFAULT_CATEGORIES: DefaultCategory[];

export function formatRupiah(amount: number): string;
export function isValidCalendarIsoDate(value: unknown): value is string;
export function validateTransactionInput(input: {
  type?: unknown;
  amount?: unknown;
  description?: unknown;
  date?: unknown;
  categoryId?: string | null;
}): ValidationResult;
export function shiftIsoDate(isoDate: string, deltaDays: number): string;
export function getDaysInMonth(yearMonth: string): number;
export function computeDashboardSummary(
  transactions: TransactionRecord[],
  options?: { today?: string; month?: string; dailyBudget?: number }
): DashboardSummary;
