import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { TransactionType } from '../../lib/finance.mjs';
import type { AddTransactionPayload, CategoryItem, TransactionItem } from '../types/app';

const QUICK_AMOUNTS = [15000, 25000, 50000, 100000];

interface AddTransactionModalProps {
  open: boolean;
  defaultType: TransactionType;
  editingTransaction?: TransactionItem | null;
  today: string;
  categories: CategoryItem[];
  onClose: () => void;
  onSubmit: (payload: AddTransactionPayload, editingId?: string) => Promise<void> | void;
}

export default function AddTransactionModal({
  open,
  defaultType,
  editingTransaction = null,
  today,
  categories,
  onClose,
  onSubmit,
}: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountStr(String(editingTransaction.amount));
      setDescription(editingTransaction.description || '');
      setDate(editingTransaction.date);
      setCategoryId(editingTransaction.categoryId);
    } else {
      setType(defaultType);
      setAmountStr('');
      setDescription('');
      setDate(today);
      const firstCat = categories.find((c) => c.type === defaultType);
      setCategoryId(firstCat ? firstCat.id : null);
    }
  }, [open, defaultType, editingTransaction, today, categories]);

  const handleSwitchType = (nextType: TransactionType) => {
    setType(nextType);
    const firstCat = categories.find((c) => c.type === nextType);
    setCategoryId(firstCat ? firstCat.id : null);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountStr.trim());
    if (!Number.isInteger(numericAmount) || numericAmount < 100) {
      setError('Nominal harus berupa angka bulat minimal Rp 100.');
      return;
    }
    if (numericAmount > 1_000_000_000_000) {
      setError('Nominal terlalu besar (maksimal Rp 1 triliun).');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onSubmit(
        {
          type,
          amount: numericAmount,
          description: description.trim(),
          categoryId,
          date,
        },
        editingTransaction?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-tx-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border-2 border-[#CFE0D7] bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:border-[#2C4451] dark:bg-[#1B2C35]"
      >
        <div className="flex items-center justify-between">
          <h2 id="add-tx-title" className="text-[18px] font-extrabold text-[#14232B] dark:text-white">
            {editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-xl p-1.5 text-[#7894A3] hover:bg-[#EAF2EE] hover:text-[#14232B] cursor-pointer dark:hover:bg-[#253A46] dark:hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Pengeluaran / Pemasukan segmented toggle */}
        <div className="mt-4 grid grid-cols-2 rounded-2xl border-2 border-[#D4E3DB] bg-[#E8F1EC] p-1 text-[13.5px] font-extrabold dark:border-[#2A404D] dark:bg-[#142229]">
          <button
            type="button"
            onClick={() => handleSwitchType('pengeluaran')}
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              type === 'pengeluaran'
                ? 'bg-white text-orange-600 shadow-2xs dark:bg-[#253B47] dark:text-[#FFB340]'
                : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3] dark:hover:text-white'
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => handleSwitchType('pemasukan')}
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              type === 'pemasukan'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#253B47] dark:text-[#7CE82B]'
                : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3] dark:hover:text-white'
            }`}
          >
            Pemasukan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Amount input + quick preset chips */}
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
            >
              Nominal (Rp)
            </label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[15px] font-extrabold text-[#7894A3]">
                Rp
              </span>
              <input
                id="tx-amount"
                type="number"
                min={100}
                max={1000000000000}
                step={1}
                inputMode="numeric"
                autoFocus
                required
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="25000"
                className="w-full rounded-2xl border-2 border-[#CFE0D7] bg-[#F5FAF7] py-3 pl-11 pr-4 font-mono text-[21px] font-extrabold text-[#14232B] placeholder:text-[#9CB3BF] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:placeholder:text-[#4D6875] dark:focus:border-[#58CC02]"
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    const current = Math.max(0, Math.round(Number(amountStr) || 0));
                    setAmountStr(String(current + val));
                  }}
                  className="btn-tactile rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-2.5 py-1 font-mono text-[11.5px] font-extrabold text-[#36525E] hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer dark:border-[#2B4350] dark:bg-[#142229] dark:text-[#A3BAC7] dark:hover:border-[#58CC02] dark:hover:text-[#7CE82B]"
                >
                  +{val / 1000}rb
                </button>
              ))}
            </div>
          </div>

          {/* Category pills */}
          <div>
            <span className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]">
              Kategori
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {filteredCategories.length === 0 ? (
                <span className="text-[12px] font-semibold text-[#6E8A98] dark:text-[#8CA8B7]">
                  Belum ada kategori — akan disimpan sebagai &ldquo;Lainnya&rdquo;.
                </span>
              ) : (
                filteredCategories.map((cat) => {
                  const selected = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`rounded-xl border-2 px-3 py-1.5 text-[12.5px] font-extrabold transition-colors cursor-pointer ${
                        selected
                          ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:border-[#58CC02] dark:bg-[#58CC02]/20 dark:text-[#A3F764]'
                          : 'border-[#CFE0D7] bg-[#F5FAF7] text-[#44616E] hover:border-[#9EB8AC] dark:border-[#2B4350] dark:bg-[#142229] dark:text-[#9CB3BF] dark:hover:border-[#4A6875]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Description + Date */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="tx-desc"
                className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
              >
                Catatan singkat (opsional)
              </label>
              <input
                id="tx-desc"
                type="text"
                maxLength={255}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={type === 'pengeluaran' ? 'Mis. Makan siang kampus' : 'Mis. Proyek web'}
                className="mt-1 w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3 py-2 text-[13px] font-semibold text-[#14232B] placeholder:text-[#7894A3] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
              />
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
              >
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-2.5 py-2 text-[12.5px] font-bold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-100 px-3 py-2 text-[12.5px] font-extrabold text-rose-700 dark:bg-[#FF4B4B]/20 dark:text-[#FF7878]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full rounded-2xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] py-3 text-[14.5px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Menyimpan...'
              : editingTransaction
                ? 'Simpan Perubahan'
                : type === 'pengeluaran'
                  ? 'Simpan Pengeluaran'
                  : 'Simpan Pemasukan'}
          </button>
        </form>
      </div>
    </div>
  );
}
