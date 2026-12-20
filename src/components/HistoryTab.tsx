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
          <p className="text-[13px] font-bold text-[#5C615D] dark:text-[#9BA0A3]">
            Buku Kas & Kategori
          </p>
          <h1 className="mt-0.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#1C1F1D] sm:text-[28px] dark:text-white">
            Riwayat Transaksi
          </h1>
        </div>

        <div className="inline-flex rounded-xl border border-[#DFD8CA] bg-[#EAE4D8] p-1 text-[12.5px] font-extrabold dark:border-[#2C2F31] dark:bg-[#1A1C1E]">
          <button
            type="button"
            onClick={() => setSubTab('ledger')}
            className={`rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer ${
              subTab === 'ledger'
                ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#26292B] dark:text-white'
                : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
            }`}
          >
            Transaksi ({transactions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer ${
              subTab === 'categories'
                ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#26292B] dark:text-white'
                : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
            }`}
          >
            Kategori ({categories.length})
          </button>
        </div>
      </div>

      {subTab === 'ledger' ? (
        <>
          {/* Month Navigator + 3 Monthly Chips */}
          <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4.5 sm:p-5 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#E2DACB] bg-[#F8F5EE] px-2 py-1 dark:border-[#2E3235] dark:bg-[#151718]">
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonthKey(month, -1))}
                  aria-label="Bulan sebelumnya"
                  className="rounded-lg p-1 text-[#5C615D] hover:bg-white hover:text-[#1C1F1D] cursor-pointer dark:text-[#969B9E] dark:hover:bg-[#25282B] dark:hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[130px] text-center text-[13.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                  {formatMonthLabel(month)}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonthKey(month, 1))}
                  aria-label="Bulan berikutnya"
                  className="rounded-lg p-1 text-[#5C615D] hover:bg-white hover:text-[#1C1F1D] cursor-pointer dark:text-[#969B9E] dark:hover:bg-[#25282B] dark:hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenAddModal('pengeluaran')}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[#0E2200] border-b-[3px] bg-[#163300] px-4 py-1.5 text-[13px] font-extrabold text-[#9FE870] hover:bg-[#1F4500] cursor-pointer dark:border-[#78C946] dark:bg-[#9FE870] dark:text-[#163300]"
              >
                <Plus className="h-4 w-4 stroke-[2.8]" />
                <span>Tambah</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-[#EAE4D8] bg-[#F8F5EE] px-3.5 py-3 dark:border-[#2A2D2F] dark:bg-[#16181A]">
                <p className="text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">Pemasukan</p>
                <p className="mt-0.5 truncate font-mono text-[14.5px] font-extrabold text-[#2F7D12] sm:text-[15.5px] dark:text-[#9FE870]">
                  +{formatRupiah(summary.pemasukanBulanIni)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE4D8] bg-[#F8F5EE] px-3.5 py-3 dark:border-[#2A2D2F] dark:bg-[#16181A]">
                <p className="text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">Pengeluaran</p>
                <p className="mt-0.5 truncate font-mono text-[14.5px] font-extrabold text-[#C2540A] sm:text-[15.5px] dark:text-[#F59E56]">
                  -{formatRupiah(summary.pengeluaranBulanIni)}
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE4D8] bg-[#F8F5EE] px-3.5 py-3 dark:border-[#2A2D2F] dark:bg-[#16181A]">
                <p className="text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">Selisih</p>
                <p
                  className={`mt-0.5 truncate font-mono text-[14.5px] font-extrabold sm:text-[15.5px] ${
                    summary.totalSaldoAkhir >= 0
                      ? 'text-[#1C1F1D] dark:text-white'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {formatRupiah(summary.totalSaldoAkhir)}
                </p>
              </div>
            </div>

            {/* Search & Filter Row */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8F8A]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari catatan atau kategori..."
                  className="w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] py-2 pl-9.5 pr-8 text-[13px] font-semibold text-[#1C1F1D] placeholder:text-[#8A8F8A] focus:border-[#163300] focus:bg-white focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8F8A] hover:text-[#1C1F1D] cursor-pointer dark:hover:text-white"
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
                  className="rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3 py-2 text-[12.5px] font-bold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-[#ECEFEE] dark:focus:border-[#9FE870]"
                >
                  <option value="all">Semua tipe</option>
                  <option value="pengeluaran">Pengeluaran</option>
                  <option value="pemasukan">Pemasukan</option>
                </select>

                <select
                  aria-label="Filter kategori"
                  value={effectiveCategoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3 py-2 text-[12.5px] font-bold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-[#ECEFEE] dark:focus:border-[#9FE870]"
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
            <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white px-6 py-12 text-center dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
              <p className="text-[15px] font-extrabold text-[#1C1F1D] dark:text-white">
                Belum ada transaksi yang cocok
              </p>
              <p className="mt-1 text-[13px] font-semibold text-[#6C706A] dark:text-[#969B9E]">
                Coba ubah filter pencarian/bulan atau tambahkan catatan baru.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedByDate.map(([dateKey, items]) => (
                <div
                  key={dateKey}
                  className="overflow-hidden rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]"
                >
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] bg-[#FAF8F3] px-4 py-2.5 text-[12.5px] font-extrabold text-[#5C615D] sm:px-5 dark:border-[#2A2D2F] dark:bg-[#191B1D] dark:text-[#A4A9AC]">
                    <span>{formatDateHeading(dateKey, today)}</span>
                    <span className="font-mono text-[11.5px] font-bold text-[#8A8F8A]">{dateKey}</span>
                  </div>
                  <ul className="divide-y divide-[#F0EBE1] dark:divide-[#272A2C]">
                    {items.map((tx) => {
                      const isIncome = tx.type === 'pemasukan';
                      const visual = getCategoryVisual(tx.categoryIcon, tx.type, tx.categoryName);
                      const CatIcon = visual.Icon;
                      return (
                        <li
                          key={tx.id}
                          className="group flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#FAF8F3] transition-colors sm:px-5 dark:hover:bg-[#242729]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${visual.bg} ${visual.text}`}
                            >
                              <CatIcon className="h-4.5 w-4.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-extrabold text-[#1C1F1D] dark:text-white">
                                {tx.description || tx.categoryName}
                              </p>
                              <p className="text-[12px] font-bold text-[#757872] dark:text-[#969B9E]">
                                {tx.categoryName}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            <span
                              className={`font-mono text-[14px] font-extrabold ${
                                isIncome
                                  ? 'text-[#2F7D12] dark:text-[#9FE870]'
                                  : 'text-[#1C1F1D] dark:text-[#F1F3F2]'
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
                                className="rounded-lg p-1.5 text-[#8A8F8A] hover:bg-[#EFEAE0] hover:text-[#1C1F1D] transition-colors cursor-pointer dark:hover:bg-[#2C3033] dark:hover:text-white"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onDeleteTransaction(tx.id)}
                                aria-label="Hapus transaksi"
                                className="rounded-lg p-1.5 text-[#8A8F8A] hover:bg-[#FDE8E8] hover:text-[#DC2626] transition-colors cursor-pointer dark:hover:bg-[#331B1B] dark:hover:text-[#F87171]"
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
            className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:grid-cols-12 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={40}
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Nama kategori baru (mis. Kos & Listrik, Side Project)"
              className="rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3.5 py-2 text-[13px] font-semibold text-[#1C1F1D] placeholder:text-[#8A8F8A] focus:border-[#163300] focus:outline-none sm:col-span-6 dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
            />
            <select
              aria-label="Tipe kategori baru"
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value as TransactionType)}
              className="rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3 py-2 text-[13px] font-bold text-[#1C1F1D] focus:border-[#163300] focus:outline-none sm:col-span-3 dark:border-[#2E3235] dark:bg-[#151718] dark:text-[#ECEFEE] dark:focus:border-[#9FE870]"
            >
              <option value="pengeluaran">Pengeluaran</option>
              <option value="pemasukan">Pemasukan</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0E2200] border-b-[3px] bg-[#163300] px-4 py-2 text-[13px] font-extrabold text-[#9FE870] hover:bg-[#1F4500] disabled:opacity-50 cursor-pointer sm:col-span-3 dark:border-[#78C946] dark:bg-[#9FE870] dark:text-[#163300]"
            >
              <Plus className="h-4 w-4 stroke-[2.8]" />
              <span>Tambah</span>
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(['pengeluaran', 'pemasukan'] as const).map((catType) => {
              const list = categories.filter((c) => c.type === catType);
              return (
                <div
                  key={catType}
                  className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4.5 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]"
                >
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-2.5 dark:border-[#2A2D2F]">
                    <span className="inline-flex items-center gap-2 text-[13.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                      <Tag
                        className={`h-4 w-4 ${
                          catType === 'pemasukan'
                            ? 'text-[#2F7D12] dark:text-[#9FE870]'
                            : 'text-[#EA6A12] dark:text-[#F59E56]'
                        }`}
                      />
                      <span>
                        {catType === 'pemasukan' ? 'Kategori Pemasukan' : 'Kategori Pengeluaran'}
                      </span>
                    </span>
                    <span className="rounded-full bg-[#F4EFE6] px-2 py-0.5 font-mono text-[11.5px] font-extrabold text-[#5C615D] dark:bg-[#272A2D] dark:text-[#969B9E]">
                      {list.length}
                    </span>
                  </div>

                  <ul className="mt-2 divide-y divide-[#F0EBE1] dark:divide-[#272A2C]">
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
                                className="w-full rounded-xl border border-[#163300] bg-white px-2.5 py-1 text-[13px] font-bold text-[#1C1F1D] focus:outline-none dark:border-[#9FE870] dark:bg-[#151718] dark:text-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveCategoryEdit(cat)}
                                aria-label="Simpan kategori"
                                className="rounded-lg bg-[#163300] p-1.5 text-[#9FE870] hover:bg-[#1F4500] cursor-pointer dark:bg-[#9FE870] dark:text-[#163300]"
                              >
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCat(null)}
                                aria-label="Batal edit"
                                className="rounded-lg bg-[#EFEAE0] p-1.5 text-[#5C615D] hover:text-[#1C1F1D] cursor-pointer dark:bg-[#2A2D2F] dark:text-[#A4A9AC] dark:hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${visual.bg} ${visual.text}`}
                                >
                                  <CatIcon className="h-3.5 w-3.5" />
                                </span>
                                <span className="truncate text-[13.5px] font-bold text-[#1C1F1D] dark:text-[#ECEFEE]">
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
                                  className="rounded-lg p-1.5 text-[#8A8F8A] hover:bg-[#EFEAE0] hover:text-[#1C1F1D] cursor-pointer dark:hover:bg-[#2C3033] dark:hover:text-white"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteCategory(cat.id)}
                                  aria-label={`Hapus ${cat.name}`}
                                  className="rounded-lg p-1.5 text-[#8A8F8A] hover:bg-[#FDE8E8] hover:text-[#DC2626] cursor-pointer dark:hover:bg-[#331B1B] dark:hover:text-[#F87171]"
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
