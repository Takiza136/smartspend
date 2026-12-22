import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { TransactionType } from '../../lib/finance.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import { formatQuickAmountChip, localizeCategoryName } from '../i18n';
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
  const { lang, t } = useLanguage();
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
      setError(t.addTxModal.errorMinAmount);
      return;
    }
    if (numericAmount > 1_000_000_000_000) {
      setError(t.addTxModal.errorMaxAmount);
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
      setError(err instanceof Error ? err.message : t.addTxModal.errorSaveFailed);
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border border-[#DFD8CA] bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 dark:border-[#2E3235] dark:bg-[#1E2022]"
      >
        <div className="flex items-center justify-between">
          <h2 id="add-tx-title" className="text-[18px] font-extrabold text-[#1C1F1D] dark:text-white">
            {editingTransaction ? t.addTxModal.titleEdit : t.addTxModal.titleAdd}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="rounded-xl p-1.5 text-[#8A8F8A] hover:bg-[#EFEAE0] hover:text-[#1C1F1D] cursor-pointer dark:hover:bg-[#2A2D2F] dark:hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Expense / Income segmented toggle */}
        <div className="mt-4 grid grid-cols-2 rounded-xl border border-[#DFD8CA] bg-[#EAE4D8] p-1 text-[13.5px] font-extrabold dark:border-[#2C2F31] dark:bg-[#151718]">
          <button
            type="button"
            onClick={() => handleSwitchType('pengeluaran')}
            className={`rounded-lg py-2 transition-colors cursor-pointer ${
              type === 'pengeluaran'
                ? 'bg-white text-[#C2540A] shadow-2xs dark:bg-[#26292B] dark:text-[#F59E56]'
                : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
            }`}
          >
            {t.common.expense}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchType('pemasukan')}
            className={`rounded-lg py-2 transition-colors cursor-pointer ${
              type === 'pemasukan'
                ? 'bg-white text-[#2F7D12] shadow-2xs dark:bg-[#26292B] dark:text-[#9FE870]'
                : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
            }`}
          >
            {t.common.income}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Amount input + quick preset chips */}
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
            >
              {t.addTxModal.amountLabel}
            </label>
            <div className="relative mt-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[15px] font-extrabold text-[#8A8F8A]">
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
                className="w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] py-3 pl-11 pr-4 font-mono text-[21px] font-extrabold text-[#1C1F1D] placeholder:text-[#A4A8A2] focus:border-[#163300] focus:bg-white focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:placeholder:text-[#555A5E] dark:focus:border-[#9FE870]"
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
                  className="btn-tactile rounded-lg border border-[#DCD4C6] bg-[#F8F5EE] px-2.5 py-1 font-mono text-[11.5px] font-extrabold text-[#444844] hover:border-[#163300] hover:text-[#163300] transition-colors cursor-pointer dark:border-[#2E3235] dark:bg-[#151718] dark:text-[#B4B9BC] dark:hover:border-[#9FE870] dark:hover:text-[#9FE870]"
                >
                  {formatQuickAmountChip(val, lang)}
                </button>
              ))}
            </div>
          </div>

          {/* Category pills */}
          <div>
            <span className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]">
              {t.addTxModal.categoryLabel}
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {filteredCategories.length === 0 ? (
                <span className="text-[12px] font-semibold text-[#757872] dark:text-[#8E9396]">
                  {t.addTxModal.noCategoriesNote}
                </span>
              ) : (
                filteredCategories.map((cat) => {
                  const selected = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-extrabold transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#78C946] bg-[#E5F6D6] text-[#163300] dark:border-[#9FE870] dark:bg-[#23331A] dark:text-[#9FE870]'
                          : 'border-[#DCD4C6] bg-[#F8F5EE] text-[#444844] hover:border-[#B5AD9E] dark:border-[#2E3235] dark:bg-[#151718] dark:text-[#B4B9BC] dark:hover:border-[#4A4F52]'
                      }`}
                    >
                      {localizeCategoryName(cat.name, lang)}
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
                className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
              >
                {t.addTxModal.descLabel}
              </label>
              <input
                id="tx-desc"
                type="text"
                maxLength={255}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  type === 'pengeluaran'
                    ? t.addTxModal.descExpensePlaceholder
                    : t.addTxModal.descIncomePlaceholder
                }
                className="mt-1 w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3 py-2 text-[13px] font-semibold text-[#1C1F1D] placeholder:text-[#8A8F8A] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
              />
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
              >
                {t.addTxModal.dateLabel}
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-2.5 py-2 text-[12.5px] font-bold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-[12.5px] font-extrabold text-[#B91C1C] dark:bg-[#2A1717] dark:text-[#F87171]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full rounded-xl border border-[#78C946] border-b-[3px] bg-[#9FE870] py-3 text-[14px] font-extrabold text-[#163300] hover:bg-[#AEF082] disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? t.addTxModal.saving
              : editingTransaction
                ? t.addTxModal.saveChanges
                : type === 'pengeluaran'
                  ? t.addTxModal.saveExpense
                  : t.addTxModal.saveIncome}
          </button>
        </form>
      </div>
    </div>
  );
}
