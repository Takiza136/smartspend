import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah, shiftIsoDate, type TransactionType } from '../../lib/finance.mjs';
import { getCategoryVisual } from '../utils/categoryTheme';
import type { BootstrapData, CategoryItem, TransactionItem } from '../types/app';

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTH_NAMES_ID[(m || 1) - 1]} ${y}`;
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1 + deltaMonths, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

function formatDateHeading(isoDate: string, todayIso: string): string {
  if (isoDate === todayIso) return 'Hari Ini';
  if (isoDate === shiftIsoDate(todayIso, -1)) return 'Kemarin';
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${d} ${MONTH_NAMES_ID[(m || 1) - 1].slice(0, 3)} ${y}`;
}

interface HistoryTabProps {
  data: BootstrapData;
  busy?: boolean;
  onChangeMonth: (nextMonth: string) => void;
  onOpenAddModal: (defaultType: TransactionType) => void;
  onEditTransaction: (tx: TransactionItem) => void;
  onDeleteTransaction: (id: string) => Promise<void> | void;
  onCreateCategory: (payload: { name: string; type: TransactionType }) => Promise<void> | void;
  onUpdateCategory: (
    id: string,
    payload: { name: string; type: TransactionType }
  ) => Promise<void> | void;
  onDeleteCategory: (id: string) => Promise<void> | void;
}

export default function HistoryTab({
  data,
  busy = false,
  onChangeMonth,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: HistoryTabProps) {
  const { transactions, categories, summary, month, today } = data;

  const [subTab, setSubTab] = useState<'ledger' | 'categories'>('ledger');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Category CRUD local form state
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('pengeluaran');
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const effectiveCategoryFilter = useMemo(() => {
    if (categoryFilter === 'all') return 'all';
    return categories.some((c) => c.id === categoryFilter) ? categoryFilter : 'all';
  }, [categoryFilter, categories]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (effectiveCategoryFilter !== 'all' && tx.categoryId !== effectiveCategoryFilter) return false;
      if (q) {
        const hay = `${tx.description} ${tx.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, search, typeFilter, effectiveCategoryFilter]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, TransactionItem[]>();
    for (const tx of filteredTransactions) {
      const list = map.get(tx.date) || [];
      list.push(tx);
      map.set(tx.date, list);
    }
    return Array.from(map.entries());
  }, [filteredTransactions]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCatName.trim().length < 2) return;
    await onCreateCategory({ name: newCatName.trim(), type: newCatType });
    setNewCatName('');
  };

  const handleSaveCategoryEdit = async (cat: CategoryItem) => {
    if (editCatName.trim().length < 2) return;
    await onUpdateCategory(cat.id, { name: editCatName.trim(), type: cat.type });
    setEditingCat(null);
    setEditCatName('');
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-tab Switch */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-extrabold text-sky-600 dark:text-[#52C4FF]">
            Buku Kas & Kategori
          </p>
          <h1 className="mt-0.5 text-[24px] font-extrabold tracking-[-0.02em] text-[#14232B] sm:text-[28px] dark:text-white">
            Riwayat Transaksi
          </h1>
        </div>

        <div className="inline-flex rounded-2xl border-2 border-[#D2E1D9] bg-[#E3EEE8] p-1 text-[12.5px] font-extrabold dark:border-[#2A404D] dark:bg-[#142229]">
          <button
            type="button"
            onClick={() => setSubTab('ledger')}
            className={`rounded-xl px-3.5 py-1.5 transition-colors cursor-pointer ${
              subTab === 'ledger'
                ? 'bg-white text-[#14232B] shadow-xs dark:bg-[#233845] dark:text-white'
                : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3] dark:hover:text-white'
            }`}
          >
            Transaksi ({transactions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`rounded-xl px-3.5 py-1.5 transition-colors cursor-pointer ${
              subTab === 'categories'
                ? 'bg-white text-[#14232B] shadow-xs dark:bg-[#233845] dark:text-white'
                : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3] dark:hover:text-white'
            }`}
          >
            Kategori ({categories.length})
          </button>
        </div>
      </div>

      {subTab === 'ledger' ? (
        <>
          {/* Month Navigator + 3 Monthly Chips */}
          <section className="rounded-3xl border-2 border-b-[5px] border-sky-300/90 bg-white p-4.5 shadow-xs sm:p-5 dark:border-[#1CB0F6]/35 dark:bg-[#1B2C35]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#D4E3DB] bg-[#F1F7F4] px-2 py-1 dark:border-[#2B4350] dark:bg-[#142229]">
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonthKey(month, -1))}
                  aria-label="Bulan sebelumnya"
                  className="rounded-xl p-1 text-[#526E7A] hover:bg-white hover:text-[#14232B] cursor-pointer dark:text-[#8CA8B7] dark:hover:bg-[#223642] dark:hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[130px] text-center text-[13.5px] font-extrabold text-[#14232B] dark:text-white">
                  {formatMonthLabel(month)}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonthKey(month, 1))}
                  aria-label="Bulan berikutnya"
                  className="rounded-xl p-1 text-[#526E7A] hover:bg-white hover:text-[#14232B] cursor-pointer dark:text-[#8CA8B7] dark:hover:bg-[#223642] dark:hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenAddModal('pengeluaran')}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] px-4 py-1.5 text-[13px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] cursor-pointer"
              >
                <Plus className="h-4 w-4 stroke-[3]" />
                <span>Tambah</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/90 px-3.5 py-3 dark:border-[#58CC02]/30 dark:bg-[#58CC02]/12">
                <p className="text-[11.5px] font-extrabold text-emerald-700 dark:text-[#7CE82B]">
                  Pemasukan
                </p>
                <p className="mt-0.5 truncate font-mono text-[14.5px] font-extrabold text-emerald-800 sm:text-[15.5px] dark:text-[#A3F764]">
                  +{formatRupiah(summary.pemasukanBulanIni)}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-orange-200 bg-orange-50/90 px-3.5 py-3 dark:border-[#FF9600]/30 dark:bg-[#FF9600]/12">
                <p className="text-[11.5px] font-extrabold text-orange-700 dark:text-[#FFB340]">
                  Pengeluaran
                </p>
                <p className="mt-0.5 truncate font-mono text-[14.5px] font-extrabold text-orange-900 sm:text-[15.5px] dark:text-[#FFC266]">
                  -{formatRupiah(summary.pengeluaranBulanIni)}
                </p>
              </div>
              <div
                className={`rounded-2xl border-2 px-3.5 py-3 ${
                  summary.totalSaldoAkhir >= 0
                    ? 'border-sky-200 bg-sky-50/90 dark:border-[#1CB0F6]/30 dark:bg-[#1CB0F6]/12'
                    : 'border-rose-200 bg-rose-50/90 dark:border-[#FF4B4B]/35 dark:bg-[#FF4B4B]/12'
                }`}
              >
                <p className="text-[11.5px] font-extrabold text-[#526E7A] dark:text-[#9CB3BF]">
                  Selisih
                </p>
                <p
                  className={`mt-0.5 truncate font-mono text-[14.5px] font-extrabold sm:text-[15.5px] ${
                    summary.totalSaldoAkhir >= 0
                      ? 'text-sky-800 dark:text-[#7AD4FF]'
                      : 'text-rose-600 dark:text-[#FF7878]'
                  }`}
                >
                  {formatRupiah(summary.totalSaldoAkhir)}
                </p>
              </div>
            </div>

            {/* Search & Filter Row */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7894A3]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari catatan atau kategori..."
                  className="w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] py-2 pl-9.5 pr-8 text-[13px] font-semibold text-[#14232B] placeholder:text-[#7894A3] focus:border-sky-500 focus:bg-white focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#1CB0F6]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7894A3] hover:text-[#14232B] cursor-pointer dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter tipe transaksi"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
                  className="rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3 py-2 text-[12.5px] font-bold text-[#273E47] focus:border-sky-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-[#E8F1F5] dark:focus:border-[#1CB0F6]"
                >
                  <option value="all">Semua tipe</option>
                  <option value="pengeluaran">Pengeluaran</option>
                  <option value="pemasukan">Pemasukan</option>
                </select>

                <select
                  aria-label="Filter kategori"
                  value={effectiveCategoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3 py-2 text-[12.5px] font-bold text-[#273E47] focus:border-sky-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-[#E8F1F5] dark:focus:border-[#1CB0F6]"
                >
                  <option value="all">Semua kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Grouped Ledger List */}
          {groupedByDate.length === 0 ? (
            <div className="rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white px-6 py-12 text-center dark:border-[#2C4451] dark:bg-[#1B2C35]">
              <p className="text-[15px] font-extrabold text-[#14232B] dark:text-white">
                Belum ada transaksi yang cocok
              </p>
              <p className="mt-1 text-[13px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
                Coba ubah filter pencarian/bulan atau tambahkan catatan baru.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedByDate.map(([dateKey, items]) => (
                <div
                  key={dateKey}
                  className="overflow-hidden rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white shadow-xs dark:border-[#2C4451] dark:bg-[#1B2C35]"
                >
                  <div className="flex items-center justify-between border-b-2 border-[#E3EFE8] bg-[#F5FAF7] px-4 py-2.5 text-[12.5px] font-extrabold text-[#44616E] sm:px-5 dark:border-[#253A46] dark:bg-[#16252D] dark:text-[#A3BAC7]">
                    <span>{formatDateHeading(dateKey, today)}</span>
                    <span className="font-mono text-[11.5px] font-bold text-[#7894A3]">{dateKey}</span>
                  </div>
                  <ul className="divide-y divide-[#E6F0EA] dark:divide-[#253A46]">
                    {items.map((tx) => {
                      const isIncome = tx.type === 'pemasukan';
                      const visual = getCategoryVisual(tx.categoryIcon, tx.type, tx.categoryName);
                      const CatIcon = visual.Icon;
                      return (
                        <li
                          key={tx.id}
                          className="group flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#F5FAF7] transition-colors sm:px-5 dark:hover:bg-[#223540]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ${visual.bg} ${visual.text} ${visual.ring}`}
                            >
                              <CatIcon className="h-4.5 w-4.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-extrabold text-[#14232B] dark:text-white">
                                {tx.description || tx.categoryName}
                              </p>
                              <p className="text-[12px] font-bold text-[#6E8A98] dark:text-[#8CA8B7]">
                                {tx.categoryName}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            <span
                              className={`font-mono text-[14px] font-extrabold ${
                                isIncome
                                  ? 'text-emerald-600 dark:text-[#7CE82B]'
                                  : 'text-[#14232B] dark:text-[#F2F7FA]'
                              }`}
                            >
                              {isIncome ? '+' : '-'}
                              {formatRupiah(tx.amount)}
                            </span>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onEditTransaction(tx)}
                                aria-label="Edit transaksi"
                                className="rounded-xl p-1.5 text-[#7894A3] hover:bg-[#E4EFE9] hover:text-[#14232B] transition-colors cursor-pointer dark:hover:bg-[#2B4350] dark:hover:text-white"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onDeleteTransaction(tx.id)}
                                aria-label="Hapus transaksi"
                                className="rounded-xl p-1.5 text-[#7894A3] hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer dark:hover:bg-[#FF4B4B]/20 dark:hover:text-[#FF7878]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Category CRUD Manager */
        <section className="space-y-4">
          <form
            onSubmit={handleAddCategory}
            className="grid grid-cols-1 gap-2.5 rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white p-5 sm:grid-cols-12 dark:border-[#2C4451] dark:bg-[#1B2C35]"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={40}
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Nama kategori baru (mis. Kos & Listrik, Side Project)"
              className="rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3.5 py-2 text-[13px] font-semibold text-[#14232B] placeholder:text-[#7894A3] focus:border-emerald-500 focus:outline-none sm:col-span-6 dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
            />
            <select
              aria-label="Tipe kategori baru"
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value as TransactionType)}
              className="rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3 py-2 text-[13px] font-bold text-[#273E47] focus:border-emerald-500 focus:outline-none sm:col-span-3 dark:border-[#2B4350] dark:bg-[#142229] dark:text-[#E8F1F5] dark:focus:border-[#58CC02]"
            >
              <option value="pengeluaran">Pengeluaran</option>
              <option value="pemasukan">Pemasukan</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] px-4 py-2 text-[13px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] disabled:opacity-50 cursor-pointer sm:col-span-3"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              <span>Tambah</span>
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(['pengeluaran', 'pemasukan'] as const).map((catType) => {
              const list = categories.filter((c) => c.type === catType);
              return (
                <div
                  key={catType}
                  className="rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white p-4.5 dark:border-[#2C4451] dark:bg-[#1B2C35]"
                >
                  <div className="flex items-center justify-between border-b-2 border-[#E3EFE8] pb-2.5 dark:border-[#253A46]">
                    <span className="inline-flex items-center gap-2 text-[13.5px] font-extrabold text-[#14232B] dark:text-white">
                      <Tag
                        className={`h-4 w-4 ${
                          catType === 'pemasukan'
                            ? 'text-emerald-600 dark:text-[#7CE82B]'
                            : 'text-orange-500 dark:text-[#FFB340]'
                        }`}
                      />
                      <span>
                        {catType === 'pemasukan' ? 'Kategori Pemasukan' : 'Kategori Pengeluaran'}
                      </span>
                    </span>
                    <span className="rounded-full bg-[#EFF6F2] px-2 py-0.5 font-mono text-[11.5px] font-extrabold text-[#526E7A] dark:bg-[#142229] dark:text-[#8CA8B7]">
                      {list.length}
                    </span>
                  </div>

                  <ul className="mt-2 divide-y divide-[#E6F0EA] dark:divide-[#253A46]">
                    {list.map((cat) => {
                      const isEditing = editingCat?.id === cat.id;
                      const visual = getCategoryVisual(cat.icon, cat.type, cat.name);
                      const CatIcon = visual.Icon;
                      return (
                        <li
                          key={cat.id}
                          className="flex items-center justify-between gap-2 py-2.5"
                        >
                          {isEditing ? (
                            <div className="flex flex-1 items-center gap-1.5">
                              <input
                                type="text"
                                value={editCatName}
                                onChange={(e) => setEditCatName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    void handleSaveCategoryEdit(cat);
                                  } else if (e.key === 'Escape') {
                                    setEditingCat(null);
                                  }
                                }}
                                autoFocus
                                className="w-full rounded-xl border-2 border-emerald-500 bg-white px-2.5 py-1 text-[13px] font-bold text-[#14232B] focus:outline-none dark:bg-[#142229] dark:text-white dark:border-[#58CC02]"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveCategoryEdit(cat)}
                                aria-label="Simpan kategori"
                                className="rounded-xl bg-[#58CC02] p-1.5 text-[#0B2304] hover:bg-[#64DF06] cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCat(null)}
                                aria-label="Batal edit"
                                className="rounded-xl bg-[#E4EFE9] p-1.5 text-[#526E7A] hover:text-[#14232B] cursor-pointer dark:bg-[#253A46] dark:text-[#9CB3BF] dark:hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${visual.bg} ${visual.text}`}
                                >
                                  <CatIcon className="h-3.5 w-3.5" />
                                </span>
                                <span className="truncate text-[13.5px] font-bold text-[#1D323D] dark:text-[#E8F1F5]">
                                  {cat.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCat(cat);
                                    setEditCatName(cat.name);
                                  }}
                                  aria-label={`Edit ${cat.name}`}
                                  className="rounded-xl p-1.5 text-[#7894A3] hover:bg-[#E4EFE9] hover:text-[#14232B] cursor-pointer dark:hover:bg-[#2B4350] dark:hover:text-white"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteCategory(cat.id)}
                                  aria-label={`Hapus ${cat.name}`}
                                  className="rounded-xl p-1.5 text-[#7894A3] hover:bg-rose-100 hover:text-rose-600 cursor-pointer dark:hover:bg-[#FF4B4B]/20 dark:hover:text-[#FF7878]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
