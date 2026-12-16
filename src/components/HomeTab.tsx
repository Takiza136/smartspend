import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import type { BootstrapData, NavTab } from '../types/app';

interface HomeTabProps {
  data: BootstrapData;
  onOpenAddModal: (defaultType: 'pengeluaran' | 'pemasukan') => void;
  onMarkNoSpend: () => void;
  onNavigateTab: (tab: NavTab) => void;
  busy?: boolean;
}

export default function HomeTab({
  data,
  onOpenAddModal,
  onMarkNoSpend,
  onNavigateTab,
  busy = false,
}: HomeTabProps) {
  const { user, summary, sevenDayStrip, transactions, today, noSpendToday, quests } = data;
  const todayTransactions = transactions.filter((tx) => tx.date === today);
  const checkedInToday = todayTransactions.length > 0 || noSpendToday;
  const canMarkNoSpend = !noSpendToday && summary.pengeluaranHariIni === 0;

  // Circular Safe-to-Spend ring math
  const spendRatio = Math.min(1, Math.max(0, summary.rasioBudgetHarian));
  const remainingRatio = summary.isOverDailyBudget ? 0 : Math.max(0, 1 - spendRatio);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - remainingRatio);

  const ringStrokeClass = summary.isOverDailyBudget
    ? 'stroke-rose-500'
    : spendRatio >= 0.8
      ? 'stroke-amber-500'
      : 'stroke-emerald-500';

  const statusCopy = summary.isOverDailyBudget
    ? `Pengeluaran hari ini melewati batas sebesar ${formatRupiah(Math.abs(summary.sisaBudgetHarian))}.`
    : noSpendToday
      ? 'Luar biasa! Hari Tanpa Belanja hari ini sudah diamankan.'
      : checkedInToday
        ? `Streak ${user.streak} hari aman! Ruang belanja hari ini masih terjaga.`
        : `Catat 1 transaksi atau klik No-Spend Day untuk lanjutkan streak ke hari ke-${user.streak + 1}.`;

  const completedQuestsCount = quests.filter((q) => q.completed).length;

  return (
    <div className="space-y-5">
      {/* Calm personal greeting */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[12.5px] font-medium text-neutral-400">
            Halo, {user.name}
          </p>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-[-0.025em] text-neutral-950 sm:text-[25px]">
            {summary.isOverDailyBudget
              ? 'Tenang, jaga lagi besok ya.'
              : noSpendToday
                ? 'Hari hemat sempurna!'
                : 'Ruang aman hari ini'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('quests')}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-[12px] font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span>
            Misi hari ini: {completedQuestsCount}/{quests.length}
          </span>
        </button>
      </div>

      {/* Primary Habit Card — Safe-to-Spend Ring + 2 Tactile Actions (NO Heavy Charts!) */}
      <section className="rounded-3xl border border-neutral-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-7">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Left: Circular Safe-to-Spend Indicator */}
          <div className="flex items-center gap-5">
            <div className="relative flex h-[108px] w-[108px] shrink-0 items-center justify-center">
              <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  className="stroke-neutral-100"
                />
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className={`${ringStrokeClass} transition-all duration-500`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[15px] font-semibold text-neutral-950">
                  {summary.isOverDailyBudget
                    ? '0%'
                    : `${Math.round(remainingRatio * 100)}%`}
                </span>
                <span className="text-[10px] font-medium text-neutral-400">tersisa</span>
              </div>
            </div>

            <div>
              <p className="text-[12px] font-medium text-neutral-400">
                Sisa batas harian ({formatRupiah(summary.dailyBudget)})
              </p>
              <p
                className={`mt-1 font-mono text-[26px] font-semibold tracking-[-0.03em] sm:text-[30px] ${
                  summary.isOverDailyBudget ? 'text-rose-600' : 'text-neutral-950'
                }`}
              >
                {summary.isOverDailyBudget
                  ? `-${formatRupiah(Math.abs(summary.sisaBudgetHarian)).replace('Rp ', 'Rp ')}`
                  : formatRupiah(summary.sisaBudgetHarian)}
              </p>
              <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-neutral-500">
                {statusCopy}
              </p>
            </div>
          </div>
        </div>

        {/* 2 Primary Tactile Actions */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onOpenAddModal('pengeluaran')}
            className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-b-[3px] border-emerald-800 bg-emerald-600 px-5 py-3 text-[13.5px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Catat Transaksi</span>
          </button>

          <button
            type="button"
            disabled={busy || !canMarkNoSpend}
            onClick={onMarkNoSpend}
            className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-[13.5px] font-semibold transition-colors ${
              noSpendToday
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 cursor-default'
                : canMarkNoSpend
                  ? 'border-neutral-200 border-b-[3px] border-b-neutral-300 bg-white text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50 cursor-pointer'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-400 cursor-not-allowed'
            }`}
          >
            {noSpendToday ? (
              <>
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                <span>No-Spend Day Tercatat</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                <span>No-Spend Day (+40 XP)</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* 7-Day Duolingo Habit Strip */}
      <section className="rounded-2xl border border-neutral-200/80 bg-white px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 fill-amber-500 text-amber-500" />
            <h2 className="text-[13.5px] font-semibold text-neutral-900">
              Ritme 7 Hari Terakhir
            </h2>
          </div>
          <span className="font-mono text-[12px] font-medium text-neutral-500">
            {user.streak} hari beruntun
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {sevenDayStrip.map((day) => (
            <div key={day.date} className="flex flex-col items-center gap-1.5">
              <span
                className={`text-[11px] font-medium ${
                  day.isToday ? 'text-neutral-950 font-semibold' : 'text-neutral-400'
                }`}
              >
                {day.label}
              </span>
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-[12px] font-semibold transition-all ${
                  day.active
                    ? 'border-amber-400 bg-amber-400 text-white shadow-[0_2px_0_0_#d97706]'
                    : day.isToday
                      ? 'border-dashed border-emerald-500 bg-emerald-50/70 text-emerald-700'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-400'
                }`}
              >
                {day.active ? <Check className="h-4 w-4 stroke-[2.8]" /> : day.dayNumber}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compact Cashflow Pulse (2 clean summary tiles — deep charts live in Profile!) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onOpenAddModal('pemasukan')}
          className="group flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-white p-4 text-left hover:border-neutral-400 transition-colors cursor-pointer"
        >
          <div>
            <p className="text-[12px] font-medium text-neutral-400">Aktivitas Hari Ini</p>
            <div className="mt-1.5 flex items-baseline gap-3 font-mono text-[14px] font-semibold">
              <span className="text-emerald-600">+{formatRupiah(summary.pemasukanHariIni)}</span>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-800">-{formatRupiah(summary.pengeluaranHariIni)}</span>
            </div>
          </div>
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600 group-hover:bg-neutral-900 group-hover:text-white transition-colors">
            + Masuk
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="group flex items-center justify-between rounded-2xl border border-neutral-200/80 bg-white p-4 text-left hover:border-neutral-400 transition-colors cursor-pointer"
        >
          <div>
            <p className="text-[12px] font-medium text-neutral-400">Saldo Bersih Bulan Ini</p>
            <p
              className={`mt-1 font-mono text-[17px] font-semibold tracking-[-0.02em] ${
                summary.totalSaldoAkhir >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {formatRupiah(summary.totalSaldoAkhir)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-neutral-400 group-hover:text-neutral-900 transition-colors">
            <span>Statistik</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      {/* Today's Activity Feed (Clean, minimal — full table lives in History!) */}
      <section className="rounded-2xl border border-neutral-200/80 bg-white">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-3.5">
          <h2 className="text-[13.5px] font-semibold text-neutral-900">
            Catatan Hari Ini
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-neutral-500 hover:text-neutral-950 transition-colors cursor-pointer"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {todayTransactions.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-[13.5px] font-medium text-neutral-700">
              {noSpendToday
                ? 'Tidak ada pengeluaran hari ini — pertahankan!'
                : 'Belum ada catatan transaksi hari ini.'}
            </p>
            <p className="mt-1 text-[12.5px] text-neutral-400">
              {noSpendToday
                ? 'Kamu sudah mengamankan streak dan bonus +40 XP.'
                : 'Catat pengeluaran/pemasukan pertamamu atau klaim No-Spend Day di atas.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {todayTransactions.slice(0, 5).map((tx) => {
              const isIncome = tx.type === 'pemasukan';
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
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

                  <span
                    className={`shrink-0 font-mono text-[13.5px] font-semibold ${
                      isIncome ? 'text-emerald-600' : 'text-neutral-900'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatRupiah(tx.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
