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
  const { user, summary, sevenDayStrip, todayTransactions, noSpendToday, quests } = data;
  const checkedInToday = todayTransactions.length > 0 || noSpendToday;
  const canMarkNoSpend = !noSpendToday && summary.pengeluaranHariIni === 0;

  // Circular Safe-to-Spend ring math
  const spendRatio = Math.min(1, Math.max(0, summary.rasioBudgetHarian));
  const remainingRatio = summary.isOverDailyBudget ? 0 : Math.max(0, 1 - spendRatio);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - remainingRatio);

  // Solid, flat editorial color blocking (Wise Botanical Green / Terracotta / Berry) — ZERO gradients or blur halos!
  const heroSurface = summary.isOverDailyBudget
    ? 'bg-[#7A1D1D] border-[#591212]'
    : spendRatio >= 0.8
      ? 'bg-[#8A3B08] border-[#612703]'
      : 'bg-[#163300] border-[#0C1E00]';

  const ringAccent = summary.isOverDailyBudget
    ? '#FCA5A5'
    : spendRatio >= 0.8
      ? '#FCD34D'
      : '#9FE870';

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
        ? `Streak ${user.streak} hari aman. Ruang belanja hari ini masih terjaga.`
        : `Catat 1 transaksi atau klik No-Spend Day untuk lanjutkan streak ke hari ke-${user.streak + 1}.`;

  const completedQuestsCount = quests.filter((q) => q.completed).length;

  return (
    <div className="space-y-5">
      {/* Greeting header */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-center gap-3">
          <SmartSpendMascot mood={mascotMood} className="h-12 w-12 shrink-0 xl:hidden" />
          <div>
            <p className="text-[13px] font-bold text-[#5C615D] dark:text-[#9BA0A3]">
              Halo, {user.name}
            </p>
            <h1 className="mt-0.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#1C1F1D] sm:text-[28px] dark:text-white">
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DACB] border-b-2 bg-white px-3 py-1 text-[12px] font-extrabold text-[#1C1F1D] hover:border-[#C7BDAA] transition-colors cursor-pointer xl:hidden dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-white"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#D98A00]" />
          <span>
            Misi: {completedQuestsCount}/{quests.length}
          </span>
        </button>
      </div>

      {/* Signature Solid Botanical Hero Card (Wise x Duolingo — flat, crisp, zero glow!) */}
      <section
        className={`rounded-3xl border border-b-[4px] p-5 text-white sm:p-6 ${heroSurface}`}
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          {/* Crisp Circular Progress Ring */}
          <div className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center rounded-full bg-white/8 p-1">
            <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8.5"
                stroke="rgba(255,255,255,0.16)"
              />
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8.5"
                strokeLinecap="round"
                stroke={ringAccent}
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[16.5px] font-extrabold text-white">
                {summary.isOverDailyBudget
                  ? '0%'
                  : `${Math.round(remainingRatio * 100)}%`}
              </span>
              <span className="text-[10.5px] font-bold text-white/75">tersisa</span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <span className="inline-flex items-center rounded-full bg-white/12 px-2.5 py-0.5 text-[11.5px] font-bold text-white/90">
              Target harian · {formatRupiah(summary.dailyBudget)}
            </span>
            <p className="mt-1.5 font-mono text-[30px] font-extrabold tracking-[-0.03em] text-white sm:text-[36px]">
              {summary.isOverDailyBudget
                ? `-${formatRupiah(Math.abs(summary.sisaBudgetHarian))}`
                : formatRupiah(summary.sisaBudgetHarian)}
            </p>
            <p className="mt-1 max-w-md text-[13.5px] font-semibold leading-relaxed text-white/80">
              {statusCopy}
            </p>
          </div>
        </div>

        {/* 2 Crisp Flat 3D Actions */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onOpenAddModal('pengeluaran')}
            className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border border-[#78C946] border-b-[4px] bg-[#9FE870] px-5 py-3 text-[14.5px] font-extrabold text-[#163300] hover:bg-[#AEF082] disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-5 w-5 stroke-[2.8]" />
            <span>Catat Transaksi</span>
          </button>

          <button
            type="button"
            disabled={busy || !canMarkNoSpend}
            onClick={onMarkNoSpend}
            className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-[14px] font-extrabold transition-colors ${
              noSpendToday
                ? 'border-white/30 bg-white/15 text-white cursor-default'
                : canMarkNoSpend
                  ? 'border-white/25 border-b-[4px] border-b-black/30 bg-white/10 text-white hover:bg-white/18 cursor-pointer'
                  : 'border-white/15 bg-black/15 text-white/45 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="h-4.5 w-4.5" />
            <span>{noSpendToday ? 'No-Spend Day Tercatat ✓' : 'No-Spend Day (+40 XP)'}</span>
          </button>
        </div>
      </section>

      {/* 7-Day Streak Medallion Strip — Calm Neutral Card */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white px-5 py-4.5 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-4.5 w-4.5 fill-[#EA6A12] text-[#EA6A12]" />
            <h2 className="text-[15px] font-extrabold text-[#1C1F1D] dark:text-white">
              Ritme 7 Hari Terakhir
            </h2>
          </div>
          <span className="rounded-full bg-[#FDF1E6] px-2.5 py-0.5 font-mono text-[12px] font-extrabold text-[#C2540A] dark:bg-[#2F2117] dark:text-[#F59E56]">
            {user.streak} hari beruntun
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {sevenDayStrip.map((day) => (
            <div key={day.date} className="flex flex-col items-center gap-1.5">
              <span
                className={`text-[11.5px] font-extrabold ${
                  day.isToday
                    ? 'text-[#163300] dark:text-[#9FE870]'
                    : 'text-[#848881] dark:text-[#7D8285]'
                }`}
              >
                {day.label}
              </span>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-[13px] font-extrabold transition-all sm:h-11 sm:w-11 ${
                  day.active
                    ? 'border-[#D45B0A] bg-[#EA6A12] text-white border-b-[3px]'
                    : day.isToday
                      ? 'border-dashed border-[#2F7D12] bg-[#EEF8E6] text-[#163300] dark:border-[#9FE870] dark:bg-[#1D2B1A] dark:text-[#9FE870]'
                      : 'border-[#E5DED2] bg-[#F8F5EE] text-[#8A8F8A] dark:border-[#2E3235] dark:bg-[#151718] dark:text-[#6E7376]'
                }`}
              >
                {day.active ? <Check className="h-5 w-5 stroke-[3]" /> : day.dayNumber}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2 Clean Cashflow Summary Cards — Uniform Neutral Borders */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onOpenAddModal('pemasukan')}
          className="btn-tactile group flex items-center justify-between rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4.5 text-left hover:border-[#C7BDAA] transition-colors cursor-pointer dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022] dark:hover:border-[#42474A]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#3A3E3A] dark:bg-[#272A2D] dark:text-[#D1D6D3]">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#757872] dark:text-[#969B9E]">
                Aktivitas Hari Ini
              </p>
              <div className="mt-0.5 flex items-baseline gap-2 font-mono text-[14px] font-extrabold">
                <span className="text-[#2F7D12] dark:text-[#9FE870]">
                  +{formatRupiah(summary.pemasukanHariIni)}
                </span>
                <span className="text-[#D2C9BA] dark:text-[#3D4245]">/</span>
                <span className="text-[#1C1F1D] dark:text-[#ECEFEE]">
                  -{formatRupiah(summary.pengeluaranHariIni)}
                </span>
              </div>
            </div>
          </div>
          <span className="rounded-lg bg-[#F4EFE6] px-2.5 py-1 text-[11.5px] font-extrabold text-[#3A3E3A] group-hover:bg-[#163300] group-hover:text-[#9FE870] transition-colors dark:bg-[#272A2D] dark:text-[#D1D6D3] dark:group-hover:bg-[#9FE870] dark:group-hover:text-[#163300]">
            + Masuk
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="btn-tactile group flex items-center justify-between rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4.5 text-left hover:border-[#C7BDAA] transition-colors cursor-pointer dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022] dark:hover:border-[#42474A]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#3A3E3A] dark:bg-[#272A2D] dark:text-[#D1D6D3]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#757872] dark:text-[#969B9E]">
                Saldo Bersih Bulan Ini
              </p>
              <p
                className={`mt-0.5 font-mono text-[16.5px] font-extrabold tracking-[-0.02em] ${
                  summary.totalSaldoAkhir >= 0
                    ? 'text-[#2F7D12] dark:text-[#9FE870]'
                    : 'text-[#DC2626] dark:text-[#F87171]'
                }`}
              >
                {formatRupiah(summary.totalSaldoAkhir)}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F4EFE6] px-2.5 py-1 text-[11.5px] font-extrabold text-[#3A3E3A] group-hover:bg-[#1C1F1D] group-hover:text-white transition-colors dark:bg-[#272A2D] dark:text-[#D1D6D3] dark:group-hover:bg-white dark:group-hover:text-[#151718]">
            <span>Grafik</span>
            <ArrowRight className="h-3 w-3" />
          </span>
        </button>
      </div>

      {/* Today's Activity Feed */}
      <section className="overflow-hidden rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex items-center justify-between border-b border-[#EFEAE0] bg-[#FAF8F3] px-5 py-3.5 dark:border-[#2A2D2F] dark:bg-[#191B1D]">
          <h2 className="text-[14.5px] font-extrabold text-[#1C1F1D] dark:text-white">
            Catatan Hari Ini
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#5C615D] hover:text-[#163300] transition-colors cursor-pointer dark:text-[#9BA0A3] dark:hover:text-[#9FE870]"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {todayTransactions.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-[15px] font-extrabold text-[#1C1F1D] dark:text-white">
              {noSpendToday
                ? 'Tidak ada pengeluaran hari ini — pertahankan!'
                : 'Belum ada catatan transaksi hari ini.'}
            </p>
            <p className="mt-1 text-[13px] font-semibold text-[#6C706A] dark:text-[#969B9E]">
              {noSpendToday
                ? 'Kamu sudah mengamankan streak dan bonus +40 XP.'
                : 'Catat pengeluaran/pemasukan pertamamu atau klaim No-Spend Day di atas.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F0EBE1] dark:divide-[#272A2C]">
            {todayTransactions.slice(0, 5).map((tx) => {
              const isIncome = tx.type === 'pemasukan';
              const visual = getCategoryVisual(tx.categoryIcon, tx.type, tx.categoryName);
              const CatIcon = visual.Icon;
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF8F3] transition-colors dark:hover:bg-[#242729]"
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

                  <span
                    className={`shrink-0 font-mono text-[14.5px] font-extrabold ${
                      isIncome
                        ? 'text-[#2F7D12] dark:text-[#9FE870]'
                        : 'text-[#1C1F1D] dark:text-[#F1F3F2]'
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
