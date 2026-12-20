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

  // Airy Bibit x TaxMate translucent-tinted botanical surface (light, breathable — no heavy dark slab!)
  const heroSurface = summary.isOverDailyBudget
    ? 'bg-[#FDF0F0]/85 border-[#F2CACA] border-b-[#E7B1B1] dark:bg-[#2A1B1B]/85 dark:border-[#4A2929] dark:border-b-[#3A1E1E]'
    : spendRatio >= 0.8
      ? 'bg-[#FEF7EA]/85 border-[#F2DAB0] border-b-[#E6C58D] dark:bg-[#292216]/85 dark:border-[#4A3B1F] dark:border-b-[#3B2E17]'
      : 'bg-[#EEF8EA]/80 border-[#CBE4C3] border-b-[#B5D6AA] dark:bg-[#1B261C]/85 dark:border-[#2E4230] dark:border-b-[#233325]';

  const ringStroke = summary.isOverDailyBudget
    ? '#DC2626'
    : spendRatio >= 0.8
      ? '#EA6A12'
      : '#16A34A';

  const ringTrackClass = summary.isOverDailyBudget
    ? 'stroke-[#F7D7D7] dark:stroke-[#472828]'
    : spendRatio >= 0.8
      ? 'stroke-[#F7E3BE] dark:stroke-[#47381D]'
      : 'stroke-[#D6ECD0] dark:stroke-[#2A3B2C]';

  const pillBadgeClass = summary.isOverDailyBudget
    ? 'bg-white/90 text-[#B91C1C] ring-[#F2CACA] dark:bg-[#1E1414]/80 dark:text-[#FCA5A5] dark:ring-[#4A2929]'
    : spendRatio >= 0.8
      ? 'bg-white/90 text-[#B54708] ring-[#F2DAB0] dark:bg-[#1F1A12]/80 dark:text-[#FCD34D] dark:ring-[#4A3B1F]'
      : 'bg-white/90 text-[#1F5600] ring-[#CBE4C3] dark:bg-[#141D15]/80 dark:text-[#9FE870] dark:ring-[#2E4230]';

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

      {/* Airy Translucent Bibit x TaxMate Safe-to-Spend Card */}
      <section
        className={`rounded-3xl border border-b-[3px] p-5 backdrop-blur-xs sm:p-6 ${heroSurface}`}
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          {/* Crisp Circular Progress Ring on translucent white medallion */}
          <div className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center rounded-full bg-white/80 p-1 shadow-2xs dark:bg-[#151718]/70">
            <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8.5"
                className={ringTrackClass}
              />
              <circle
                cx="52"
                cy="52"
                r={radius}
                fill="none"
                strokeWidth="8.5"
                strokeLinecap="round"
                stroke={ringStroke}
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[16.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                {summary.isOverDailyBudget
                  ? '0%'
                  : `${Math.round(remainingRatio * 100)}%`}
              </span>
              <span className="text-[10.5px] font-bold text-[#666B66] dark:text-[#969B9E]">
                tersisa
              </span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <span
              className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11.5px] font-extrabold ring-1 ${pillBadgeClass}`}
            >
              Target harian · {formatRupiah(summary.dailyBudget)}
            </span>
            <p
              className={`mt-2 font-mono text-[31px] font-extrabold tracking-[-0.03em] sm:text-[37px] ${
                summary.isOverDailyBudget
                  ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                  : 'text-[#163300] dark:text-white'
              }`}
            >
              {summary.isOverDailyBudget
                ? `-${formatRupiah(Math.abs(summary.sisaBudgetHarian))}`
                : formatRupiah(summary.sisaBudgetHarian)}
            </p>
            <p className="mt-1 max-w-md text-[13.5px] font-semibold leading-relaxed text-[#485746] dark:text-[#B4BEB5]">
              {statusCopy}
            </p>
          </div>
        </div>

        {/* 2 TaxMate-style Tactile Buttons (Fresh Lime + Crisp White) */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onOpenAddModal('pengeluaran')}
            className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border border-[#78C946] border-b-[3px] bg-[#9FE870] px-5 py-3 text-[14.5px] font-extrabold text-[#163300] hover:bg-[#AEF082] disabled:opacity-50 cursor-pointer"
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
                ? 'border-[#C4E8A8] bg-[#E5F6D6] text-[#1F5600] cursor-default dark:border-[#324D24] dark:bg-[#23331A] dark:text-[#9FE870]'
                : canMarkNoSpend
                  ? 'border-[#DCD4C6] border-b-[3px] border-b-[#CFC5B4] bg-white text-[#1C1F1D] hover:bg-[#FAF8F3] cursor-pointer dark:border-[#363A3D] dark:border-b-[#25282B] dark:bg-[#1E2022] dark:text-white dark:hover:bg-[#25282B]'
                  : 'border-[#E2DACB] bg-white/55 text-[#8A8F8A] cursor-not-allowed dark:border-[#2C2F31] dark:bg-[#1A1C1E]/60 dark:text-[#666B6E]'
            }`}
          >
            <ShieldCheck className="h-4.5 w-4.5 text-[#16A34A] dark:text-[#9FE870]" />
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
          <span className="rounded-lg bg-[#F4EFE6] px-2.5 py-1 text-[11.5px] font-extrabold text-[#3A3E3A] group-hover:bg-[#9FE870] group-hover:text-[#163300] transition-colors dark:bg-[#272A2D] dark:text-[#D1D6D3] dark:group-hover:bg-[#9FE870] dark:group-hover:text-[#163300]">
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
