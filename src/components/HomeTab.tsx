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
    ? 'from-rose-600 via-rose-600 to-orange-600 border-rose-800 dark:from-[#9F1D35] dark:via-[#7E1B2F] dark:to-[#6B2318] dark:border-[#FF4B4B]/55 dark:border-b-[#57121F] dark:shadow-[0_14px_34px_rgba(255,75,75,0.2)]'
    : spendRatio >= 0.8
      ? 'from-amber-500 via-orange-500 to-amber-600 border-amber-700 dark:from-[#9E5600] dark:via-[#804300] dark:to-[#663308] dark:border-[#FF9600]/55 dark:border-b-[#4D2400] dark:shadow-[0_14px_34px_rgba(255,150,0,0.2)]'
      : 'from-emerald-500 via-emerald-600 to-teal-700 border-emerald-800 dark:from-[#166534] dark:via-[#115E49] dark:to-[#0E4A5C] dark:border-[#58CC02]/45 dark:border-b-[#0A332A] dark:shadow-[0_14px_34px_rgba(16,185,129,0.2)]';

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
            <p className="text-[13px] font-extrabold text-emerald-700 dark:text-[#7CE82B]">
              Halo, {user.name} 👋
            </p>
            <h1 className="mt-0.5 text-[24px] font-extrabold tracking-[-0.02em] text-[#14232B] sm:text-[28px] dark:text-white">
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
          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[3px] border-amber-300 bg-amber-100 px-3 py-1 text-[12px] font-extrabold text-amber-900 hover:bg-amber-200 transition-colors cursor-pointer xl:hidden dark:border-[#FFC800]/45 dark:bg-[#FFC800]/16 dark:text-[#FFD633]"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-[#FFC800]" />
          <span>
            Misi: {completedQuestsCount}/{quests.length}
          </span>
        </button>
      </div>

      {/* Vibrant Tactile Safe-to-Spend Hero Banner */}
      <section
        className={`relative overflow-hidden rounded-3xl border-2 border-b-[5px] bg-gradient-to-br p-5 text-white shadow-sm sm:p-6 ${heroGradient}`}
      >
        {/* Subtle decorative glow accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-12 h-40 w-40 rounded-full bg-[#58CC02]/15 blur-2xl"
        />

        <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          {/* Luminous Circular Progress Ring */}
          <div className="relative flex h-[116px] w-[116px] shrink-0 items-center justify-center rounded-full bg-black/15 p-1 ring-2 ring-white/15 backdrop-blur-xs">
            <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="9"
                stroke="rgba(255,255,255,0.22)"
              />
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="9"
                strokeLinecap="round"
                stroke={summary.isOverDailyBudget ? '#FF9E9E' : '#A3F764'}
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[17px] font-extrabold text-white">
                {summary.isOverDailyBudget
                  ? '0%'
                  : `${Math.round(remainingRatio * 100)}%`}
              </span>
              <span className="text-[11px] font-bold text-white/80">tersisa</span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <span className="inline-flex items-center rounded-full bg-black/20 px-3 py-0.5 text-[12px] font-bold text-white/90 ring-1 ring-white/15">
              Target harian · {formatRupiah(summary.dailyBudget)}
            </span>
            <p className="mt-1.5 font-mono text-[30px] font-extrabold tracking-[-0.03em] text-white sm:text-[36px]">
              {summary.isOverDailyBudget
                ? `-${formatRupiah(Math.abs(summary.sisaBudgetHarian))}`
                : formatRupiah(summary.sisaBudgetHarian)}
            </p>
            <p className="mt-1.5 max-w-md text-[13.5px] font-semibold leading-relaxed text-white/90">
              {statusCopy}
            </p>
          </div>
        </div>

        {/* 2 Tactile High-Contrast 3D Primary Actions */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onOpenAddModal('pengeluaran')}
            className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-emerald-200 border-b-[4px] bg-white px-5 py-3 text-[14.5px] font-extrabold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50 cursor-pointer dark:border-[#46A302] dark:bg-[#58CC02] dark:text-[#0B2304] dark:hover:bg-[#64DF06]"
          >
            <Plus className="h-5 w-5 stroke-[3]" />
            <span>Catat Transaksi</span>
          </button>

          <button
            type="button"
            disabled={busy || !canMarkNoSpend}
            onClick={onMarkNoSpend}
            className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-[14px] font-extrabold transition-colors ${
              noSpendToday
                ? 'border-white/40 bg-white/20 text-white cursor-default'
                : canMarkNoSpend
                  ? 'border-white/35 border-b-[4px] border-b-black/30 bg-black/20 text-white hover:bg-black/30 cursor-pointer'
                  : 'border-white/20 bg-black/15 text-white/55 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="h-4.5 w-4.5" />
            <span>{noSpendToday ? 'No-Spend Day Tercatat ✓' : 'No-Spend Day (+40 XP)'}</span>
          </button>
        </div>
      </section>

      {/* Colorful 7-Day Duolingo Streak Medallion Strip */}
      <section className="rounded-3xl border-2 border-b-[5px] border-amber-300/90 bg-white px-5 py-4.5 shadow-xs dark:border-[#FF9600]/35 dark:bg-[#1B2C35]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-orange-500 dark:bg-[#FF9600]/20 dark:text-[#FF9600]">
              <Flame className="h-4.5 w-4.5 fill-[#FF9600]" />
            </span>
            <h2 className="text-[15px] font-extrabold text-[#14232B] dark:text-white">
              Ritme 7 Hari Terakhir
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-0.5 font-mono text-[12px] font-extrabold text-amber-800 ring-1 ring-amber-300 dark:bg-[#FF9600]/18 dark:text-[#FFB340] dark:ring-[#FF9600]/40">
            🔥 {user.streak} hari
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {sevenDayStrip.map((day) => (
            <div key={day.date} className="flex flex-col items-center gap-1.5">
              <span
                className={`text-[11.5px] font-extrabold ${
                  day.isToday
                    ? 'text-emerald-700 dark:text-[#7CE82B]'
                    : 'text-[#6A8591] dark:text-[#7894A3]'
                }`}
              >
                {day.label}
              </span>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-[13px] font-extrabold transition-all sm:h-11 sm:w-11 ${
                  day.active
                    ? 'border-[#FFB340] bg-gradient-to-b from-[#FFB340] to-[#FF7B00] text-white shadow-[0_4px_0_0_#B84E00]'
                    : day.isToday
                      ? 'border-dashed border-emerald-500 bg-emerald-100 text-emerald-800 dark:border-[#58CC02] dark:bg-[#58CC02]/15 dark:text-[#8EF442]'
                      : 'border-[#D5E3DC] bg-[#F1F6F3] text-[#6E8A98] dark:border-[#2B4350] dark:bg-[#142229] dark:text-[#6E8A98]'
                }`}
              >
                {day.active ? <Check className="h-5 w-5 stroke-[3]" /> : day.dayNumber}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2 Colorful Tactile Cashflow Pulse Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onOpenAddModal('pemasukan')}
          className="btn-tactile group flex items-center justify-between rounded-3xl border-2 border-b-[5px] border-sky-300/90 bg-white p-4.5 text-left shadow-xs hover:border-sky-500 transition-colors cursor-pointer dark:border-[#1CB0F6]/35 dark:bg-[#1B2C35] dark:hover:border-[#1CB0F6]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-[#1CB0F6]/20 dark:text-[#52C4FF]">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#5E7B87] dark:text-[#8CA8B7]">
                Aktivitas Hari Ini
              </p>
              <div className="mt-0.5 flex items-baseline gap-2 font-mono text-[14px] font-extrabold">
                <span className="text-emerald-600 dark:text-[#7CE82B]">
                  +{formatRupiah(summary.pemasukanHariIni)}
                </span>
                <span className="text-[#AEC2B9] dark:text-[#3A5666]">/</span>
                <span className="text-[#1D323D] dark:text-[#E8F1F5]">
                  -{formatRupiah(summary.pengeluaranHariIni)}
                </span>
              </div>
            </div>
          </div>
          <span className="rounded-xl bg-sky-100 px-2.5 py-1 text-[11.5px] font-extrabold text-sky-700 group-hover:bg-sky-500 group-hover:text-white transition-colors dark:bg-[#1CB0F6]/20 dark:text-[#52C4FF] dark:group-hover:bg-[#1CB0F6] dark:group-hover:text-[#082230]">
            + Masuk
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="btn-tactile group flex items-center justify-between rounded-3xl border-2 border-b-[5px] border-violet-300/90 bg-white p-4.5 text-left shadow-xs hover:border-violet-500 transition-colors cursor-pointer dark:border-[#CE82FF]/35 dark:bg-[#1B2C35] dark:hover:border-[#CE82FF]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-[#CE82FF]/20 dark:text-[#D99BFF]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#5E7B87] dark:text-[#8CA8B7]">
                Saldo Bersih Bulan Ini
              </p>
              <p
                className={`mt-0.5 font-mono text-[17px] font-extrabold tracking-[-0.02em] ${
                  summary.totalSaldoAkhir >= 0
                    ? 'text-emerald-700 dark:text-[#7CE82B]'
                    : 'text-rose-600 dark:text-[#FF7878]'
                }`}
              >
                {formatRupiah(summary.totalSaldoAkhir)}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl bg-violet-100 px-2.5 py-1 text-[11.5px] font-extrabold text-violet-700 group-hover:bg-violet-600 group-hover:text-white transition-colors dark:bg-[#CE82FF]/20 dark:text-[#D99BFF] dark:group-hover:bg-[#CE82FF] dark:group-hover:text-[#1D0B2E]">
            <span>Grafik</span>
            <ArrowRight className="h-3 w-3" />
          </span>
        </button>
      </div>

      {/* Today's Activity Feed */}
      <section className="overflow-hidden rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white shadow-xs dark:border-[#2C4451] dark:bg-[#1B2C35]">
        <div className="flex items-center justify-between border-b-2 border-[#E3EFE8] bg-[#F5FAF7] px-5 py-3.5 dark:border-[#253A46] dark:bg-[#16252D]">
          <h2 className="text-[14.5px] font-extrabold text-[#14232B] dark:text-white">
            Catatan Hari Ini
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex items-center gap-1 text-[12.5px] font-extrabold text-sky-600 hover:text-sky-700 transition-colors cursor-pointer dark:text-[#52C4FF] dark:hover:text-[#8AD8FF]"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {todayTransactions.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[12px] font-extrabold text-emerald-700 dark:bg-[#58CC02]/15 dark:text-[#7CE82B]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{noSpendToday ? 'Hari Hemat Aktif' : 'Dompet Masih Utuh'}</span>
            </span>
            <p className="mt-2.5 text-[15px] font-extrabold text-[#14232B] dark:text-white">
              {noSpendToday
                ? 'Tidak ada pengeluaran hari ini — pertahankan!'
                : 'Belum ada catatan transaksi hari ini.'}
            </p>
            <p className="mt-1 text-[13px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
              {noSpendToday
                ? 'Kamu sudah mengamankan streak dan bonus +40 XP.'
                : 'Catat pengeluaran/pemasukan pertamamu atau klaim No-Spend Day di atas.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E6F0EA] dark:divide-[#253A46]">
            {todayTransactions.slice(0, 5).map((tx) => {
              const isIncome = tx.type === 'pemasukan';
              const visual = getCategoryVisual(tx.categoryIcon, tx.type, tx.categoryName);
              const CatIcon = visual.Icon;
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#F5FAF7] transition-colors dark:hover:bg-[#223540]"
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

                  <span
                    className={`shrink-0 font-mono text-[14.5px] font-extrabold ${
                      isIncome
                        ? 'text-emerald-600 dark:text-[#7CE82B]'
                        : 'text-[#14232B] dark:text-[#F2F7FA]'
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
