import {
  ArrowRight,
  Check,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { getCategoryVisual } from '../utils/categoryTheme';
import { SmartSpendMascot, type MascotMood } from './SmartSpendArt';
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

  const heroGradient = summary.isOverDailyBudget
    ? 'from-rose-500 via-rose-600 to-orange-600 border-rose-700'
    : spendRatio >= 0.8
      ? 'from-amber-500 via-orange-500 to-amber-600 border-amber-700'
      : 'from-emerald-500 via-emerald-600 to-teal-600 border-emerald-800';

  const mascotMood: MascotMood = summary.isOverDailyBudget
    ? 'alert'
    : noSpendToday || (checkedInToday && user.streak >= 5)
      ? 'excited'
      : 'happy';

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
      {/* Greeting header */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-center gap-3">
          <SmartSpendMascot mood={mascotMood} className="h-12 w-12 shrink-0 xl:hidden" />
          <div>
            <p className="text-[12.5px] font-semibold text-emerald-700">
              Halo, {user.name} 👋
            </p>
            <h1 className="mt-0.5 text-[23px] font-bold tracking-[-0.025em] text-neutral-950 sm:text-[26px]">
              {summary.isOverDailyBudget
                ? 'Tenang, jaga lagi besok ya.'
                : noSpendToday
                  ? 'Hari hemat sempurna!'
                  : 'Ruang aman hari ini'}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('quests')}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-amber-50 px-3 py-1 text-[12px] font-bold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer xl:hidden"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span>
            Misi: {completedQuestsCount}/{quests.length}
          </span>
        </button>
      </div>

      {/* Vibrant Tactile Safe-to-Spend Hero Banner (Duolingo-inspired color + tactile depth) */}
      <section
        className={`overflow-hidden rounded-3xl border-2 border-b-[5px] bg-gradient-to-br p-5 text-white shadow-sm sm:p-6 ${heroGradient}`}
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          {/* Bright White Circular Progress Ring */}
          <div className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center rounded-full bg-white/12 p-1 backdrop-blur-xs">
            <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8.5"
                stroke="rgba(255,255,255,0.22)"
              />
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8.5"
                strokeLinecap="round"
                stroke="#FFFFFF"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[16px] font-bold text-white">
                {summary.isOverDailyBudget
                  ? '0%'
                  : `${Math.round(remainingRatio * 100)}%`}
              </span>
              <span className="text-[10.5px] font-medium text-white/80">tersisa</span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-[12.5px] font-semibold text-white/85">
              Sisa batas harian · target {formatRupiah(summary.dailyBudget)}
            </p>
            <p className="mt-1 font-mono text-[28px] font-bold tracking-[-0.03em] text-white sm:text-[34px]">
              {summary.isOverDailyBudget
                ? `-${formatRupiah(Math.abs(summary.sisaBudgetHarian))}`
                : formatRupiah(summary.sisaBudgetHarian)}
            </p>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-white/90">
              {statusCopy}
            </p>
          </div>
        </div>

        {/* 2 Tactile High-Contrast Primary Actions */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onOpenAddModal('pengeluaran')}
            className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-neutral-200 bg-white px-5 py-3 text-[14px] font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5 stroke-[2.6]" />
            <span>Catat Transaksi</span>
          </button>

          <button
            type="button"
            disabled={busy || !canMarkNoSpend}
            onClick={onMarkNoSpend}
            className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-[13.5px] font-bold transition-colors ${
              noSpendToday
                ? 'border-white/40 bg-white/20 text-white cursor-default'
                : canMarkNoSpend
                  ? 'border-white/35 border-b-4 border-b-black/20 bg-black/15 text-white hover:bg-black/25 cursor-pointer'
                  : 'border-white/20 bg-black/10 text-white/55 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="h-4.5 w-4.5" />
            <span>{noSpendToday ? 'No-Spend Day Tercatat ✓' : 'No-Spend Day (+40 XP)'}</span>
          </button>
        </div>
      </section>

      {/* Colorful 7-Day Duolingo Streak Medallion Strip */}
      <section className="rounded-3xl border-2 border-b-4 border-amber-200/90 bg-white px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-orange-500">
              <Flame className="h-4 w-4 fill-orange-500" />
            </span>
            <h2 className="text-[14px] font-bold text-neutral-900">
              Ritme 7 Hari Terakhir
            </h2>
          </div>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[12px] font-bold text-amber-700 ring-1 ring-amber-200">
            🔥 {user.streak} hari
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {sevenDayStrip.map((day) => (
            <div key={day.date} className="flex flex-col items-center gap-1.5">
              <span
                className={`text-[11px] font-semibold ${
                  day.isToday ? 'text-emerald-700' : 'text-neutral-400'
                }`}
              >
                {day.label}
              </span>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-[12.5px] font-bold transition-all ${
                  day.active
                    ? 'border-orange-400 bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-[0_3px_0_0_#c2410c]'
                    : day.isToday
                      ? 'border-dashed border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-400'
                }`}
              >
                {day.active ? <Check className="h-4.5 w-4.5 stroke-[3]" /> : day.dayNumber}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2 Colorful Tactile Cashflow Pulse Cards (Charts remain cleanly inside Profile!) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onOpenAddModal('pemasukan')}
          className="group flex items-center justify-between rounded-3xl border-2 border-b-4 border-sky-200/90 bg-white p-4 text-left hover:border-sky-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-neutral-400">Aktivitas Hari Ini</p>
              <div className="mt-0.5 flex items-baseline gap-2 font-mono text-[13.5px] font-bold">
                <span className="text-emerald-600">+{formatRupiah(summary.pemasukanHariIni)}</span>
                <span className="text-neutral-300">/</span>
                <span className="text-neutral-800">-{formatRupiah(summary.pengeluaranHariIni)}</span>
              </div>
            </div>
          </div>
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 group-hover:bg-sky-600 group-hover:text-white transition-colors">
            + Masuk
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="group flex items-center justify-between rounded-3xl border-2 border-b-4 border-violet-200/90 bg-white p-4 text-left hover:border-violet-400 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-neutral-400">Saldo Bersih Bulan Ini</p>
              <p
                className={`mt-0.5 font-mono text-[16.5px] font-bold tracking-[-0.02em] ${
                  summary.totalSaldoAkhir >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {formatRupiah(summary.totalSaldoAkhir)}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 group-hover:bg-violet-600 group-hover:text-white transition-colors">
            <span>Grafik</span>
            <ArrowRight className="h-3 w-3" />
          </span>
        </button>
      </div>

      {/* Today's Activity Feed with Colorful Category Icons */}
      <section className="rounded-3xl border-2 border-b-4 border-neutral-200/90 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-3.5">
          <h2 className="text-[14px] font-bold text-neutral-900">Catatan Hari Ini</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-sky-600 hover:text-sky-700 transition-colors cursor-pointer"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {todayTransactions.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-[14px] font-bold text-neutral-800">
              {noSpendToday
                ? 'Tidak ada pengeluaran hari ini — pertahankan!'
                : 'Belum ada catatan transaksi hari ini.'}
            </p>
            <p className="mt-1 text-[12.5px] text-neutral-500">
              {noSpendToday
                ? 'Kamu sudah mengamankan streak dan bonus +40 XP.'
                : 'Catat pengeluaran/pemasukan pertamamu atau klaim No-Spend Day di atas.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {todayTransactions.slice(0, 5).map((tx) => {
              const isIncome = tx.type === 'pemasukan';
              const visual = getCategoryVisual(tx.categoryIcon, tx.type, tx.categoryName);
              const CatIcon = visual.Icon;
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-neutral-50/70 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${visual.bg} ${visual.text}`}
                    >
                      <CatIcon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-neutral-900">
                        {tx.description || tx.categoryName}
                      </p>
                      <p className="text-[11.5px] font-medium text-neutral-400">
                        {tx.categoryName}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 font-mono text-[14px] font-bold ${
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
