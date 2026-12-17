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

  // Sync defaults cleanly whenever modal opens (create vs edit mode)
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

  // Keep category aligned when switching Pengeluaran <-> Pemasukan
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
    const numericAmount = Number(amountStr.replace(/[^\d]/g, ''));
    if (!Number.isInteger(numericAmount) || numericAmount < 100) {
      setError('Nominal harus minimal Rp 100.');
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border border-neutral-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 id="add-tx-title" className="text-[16px] font-semibold text-neutral-950">
            {editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pengeluaran / Pemasukan segmented toggle */}
        <div className="mt-4 grid grid-cols-2 rounded-2xl bg-neutral-100 p-1 text-[13px] font-semibold">
          <button
            type="button"
            onClick={() => handleSwitchType('pengeluaran')}
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              type === 'pengeluaran'
                ? 'bg-white text-neutral-950 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => handleSwitchType('pemasukan')}
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              type === 'pemasukan'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Pemasukan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Amount input + quick preset chips */}
          <div>
            <label htmlFor="tx-amount" className="block text-[12px] font-medium text-neutral-500">
              Nominal (Rp)
            </label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[15px] font-semibold text-neutral-400">
                Rp
              </span>
              <input
                id="tx-amount"
                type="number"
                min={100}
                step={100}
                inputMode="numeric"
                autoFocus
                required
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                placeholder="25000"
                className="w-full rounded-2xl border border-neutral-200 py-3 pl-11 pr-4 font-mono text-[20px] font-semibold text-neutral-950 placeholder:text-neutral-300 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    const current = Number(amountStr) || 0;
                    setAmountStr(String(current + val));
                  }}
                  className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[11.5px] font-medium text-neutral-600 hover:border-neutral-400 hover:bg-white hover:text-neutral-950 transition-colors cursor-pointer"
                >
                  +{val / 1000}rb
                </button>
              ))}
            </div>
          </div>

          {/* Category pills */}
          <div>
            <span className="block text-[12px] font-medium text-neutral-500">Kategori</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {filteredCategories.map((cat) => {
                const selected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description + Date */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="tx-desc" className="block text-[12px] font-medium text-neutral-500">
                Catatan singkat (opsional)
              </label>
              <input
                id="tx-desc"
                type="text"
                maxLength={255}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={type === 'pengeluaran' ? 'Mis. Makan siang kampus' : 'Mis. Proyek web'}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-[12px] font-medium text-neutral-500">
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-neutral-200 px-2.5 py-2 text-[12.5px] text-neutral-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full rounded-2xl border-b-[3px] border-emerald-800 bg-emerald-600 py-3 text-[13.5px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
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
