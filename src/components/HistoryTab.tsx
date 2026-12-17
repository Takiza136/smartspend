import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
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

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
      if (q) {
        const hay = `${tx.description} ${tx.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, search, typeFilter, categoryFilter]);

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
          <p className="text-[12.5px] font-medium text-neutral-400">Buku Kas & Kategori</p>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-[-0.025em] text-neutral-950 sm:text-[25px]">
            Riwayat Transaksi
          </h1>
        </div>

        <div className="inline-flex rounded-full bg-neutral-200/70 p-0.5 text-[12.5px] font-medium">
          <button
            type="button"
            onClick={() => setSubTab('ledger')}
            className={`rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
              subTab === 'ledger'
                ? 'bg-white text-neutral-950 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Transaksi ({transactions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`rounded-full px-3.5 py-1.5 transition-colors cursor-pointer ${
              subTab === 'categories'
                ? 'bg-white text-neutral-950 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Kategori ({categories.length})
          </button>
        </div>
      </div>

      {subTab === 'ledger' ? (
        <>
          {/* Month Navigator + 3 Monthly Chips */}
          <section className="rounded-3xl border border-neutral-200/90 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-1">
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonthKey(month, -1))}
                  aria-label="Bulan sebelumnya"
                  className="rounded-full p-1 text-neutral-500 hover:bg-white hover:text-neutral-950 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[126px] text-center text-[13px] font-semibold text-neutral-900">
                  {formatMonthLabel(month)}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonthKey(month, 1))}
                  aria-label="Bulan berikutnya"
                  className="rounded-full p-1 text-neutral-500 hover:bg-white hover:text-neutral-950 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenAddModal('pengeluaran')}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-full border-b-[2px] border-emerald-800 bg-emerald-600 px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-emerald-50/70 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-emerald-700/80">Pemasukan</p>
                <p className="mt-0.5 truncate font-mono text-[13.5px] font-semibold text-emerald-700 sm:text-[15px]">
                  +{formatRupiah(summary.pemasukanBulanIni)}
                </p>
              </div>
              <div className="rounded-2xl bg-neutral-100/80 px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-neutral-500">Pengeluaran</p>
                <p className="mt-0.5 truncate font-mono text-[13.5px] font-semibold text-neutral-900 sm:text-[15px]">
                  -{formatRupiah(summary.pengeluaranBulanIni)}
                </p>
              </div>
              <div
                className={`rounded-2xl px-3.5 py-2.5 ${
                  summary.totalSaldoAkhir >= 0 ? 'bg-neutral-50' : 'bg-rose-50/70'
                }`}
              >
                <p className="text-[11px] font-medium text-neutral-500">Selisih</p>
                <p
                  className={`mt-0.5 truncate font-mono text-[13.5px] font-semibold sm:text-[15px] ${
                    summary.totalSaldoAkhir >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {formatRupiah(summary.totalSaldoAkhir)}
                </p>
              </div>
            </div>

            {/* Search & Filter Row */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari catatan atau kategori..."
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 py-2 pl-8.5 pr-8 text-[12.5px] text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-800 cursor-pointer"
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
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-[12.5px] font-medium text-neutral-700 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="all">Semua tipe</option>
                  <option value="pengeluaran">Pengeluaran</option>
                  <option value="pemasukan">Pemasukan</option>
                </select>

                <select
                  aria-label="Filter kategori"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-[12.5px] font-medium text-neutral-700 focus:border-emerald-600 focus:outline-none"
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
            <div className="rounded-3xl border border-neutral-200/80 bg-white px-6 py-12 text-center">
              <p className="text-[14px] font-semibold text-neutral-800">
                Belum ada transaksi yang cocok
              </p>
              <p className="mt-1 text-[12.5px] text-neutral-400">
                Coba ubah filter pencarian/bulan atau tambahkan catatan baru.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedByDate.map(([dateKey, items]) => (
                <div
                  key={dateKey}
                  className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white"
                >
                  <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/70 px-4 py-2 text-[11.5px] font-semibold text-neutral-500 sm:px-5">
                    <span>{formatDateHeading(dateKey, today)}</span>
                    <span className="font-mono font-normal text-neutral-400">{dateKey}</span>
                  </div>
                  <ul className="divide-y divide-neutral-100">
                    {items.map((tx) => {
                      const isIncome = tx.type === 'pemasukan';
                      return (
                        <li
                          key={tx.id}
                          className="group flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-neutral-50/60 transition-colors sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                isIncome
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : 'bg-neutral-100 text-neutral-700'
                              }`}
                            >
                              {isIncome ? (
                                <ArrowDownLeft className="h-4 w-4" />
                              ) : (
                                <ArrowUpRight className="h-4 w-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[13.5px] font-medium text-neutral-900">
                                {tx.description || tx.categoryName}
                              </p>
                              <p className="text-[11.5px] text-neutral-400">{tx.categoryName}</p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            <span
                              className={`font-mono text-[13.5px] font-semibold ${
                                isIncome ? 'text-emerald-600' : 'text-neutral-900'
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
                                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-200/70 hover:text-neutral-900 transition-colors cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onDeleteTransaction(tx.id)}
                                aria-label="Hapus transaksi"
                                className="rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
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
            className="grid grid-cols-1 gap-2.5 rounded-3xl border border-neutral-200/90 bg-white p-5 sm:grid-cols-12"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={40}
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Nama kategori baru (mis. Kos & Listrik, Side Project)"
              className="rounded-xl border border-neutral-200 px-3.5 py-2 text-[13px] text-neutral-900 focus:border-emerald-600 focus:outline-none sm:col-span-6"
            />
            <select
              aria-label="Tipe kategori baru"
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value as TransactionType)}
              className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-[13px] font-medium text-neutral-700 focus:border-emerald-600 focus:outline-none sm:col-span-3"
            >
              <option value="pengeluaran">Pengeluaran</option>
              <option value="pemasukan">Pemasukan</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-b-[2px] border-emerald-800 bg-emerald-600 px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer sm:col-span-3"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah</span>
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(['pengeluaran', 'pemasukan'] as const).map((catType) => {
              const list = categories.filter((c) => c.type === catType);
              return (
                <div
                  key={catType}
                  className="rounded-2xl border border-neutral-200/80 bg-white p-4"
                >
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-neutral-900">
                      <Tag
                        className={`h-3.5 w-3.5 ${
                          catType === 'pemasukan' ? 'text-emerald-600' : 'text-neutral-500'
                        }`}
                      />
                      <span>
                        {catType === 'pemasukan' ? 'Kategori Pemasukan' : 'Kategori Pengeluaran'}
                      </span>
                    </span>
                    <span className="font-mono text-[11.5px] text-neutral-400">{list.length}</span>
                  </div>

                  <ul className="mt-2 divide-y divide-neutral-100">
                    {list.map((cat) => {
                      const isEditing = editingCat?.id === cat.id;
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
                                autoFocus
                                className="w-full rounded-lg border border-emerald-500 px-2.5 py-1 text-[12.5px] text-neutral-900 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveCategoryEdit(cat)}
                                aria-label="Simpan kategori"
                                className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCat(null)}
                                aria-label="Batal edit"
                                className="rounded-lg bg-neutral-100 p-1.5 text-neutral-500 hover:text-neutral-900 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span className="truncate text-[13px] font-medium text-neutral-800">
                                {cat.name}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCat(cat);
                                    setEditCatName(cat.name);
                                  }}
                                  aria-label={`Edit ${cat.name}`}
                                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteCategory(cat.id)}
                                  aria-label={`Hapus ${cat.name}`}
                                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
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
