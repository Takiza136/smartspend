import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Flame,
  Gift,
  Heart,
  Home,
  Moon,
  PiggyBank,
  Plus,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Sun,
  Target,
  User,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { SmartSpendLogo, SmartSpendMascot, type MascotMood } from './SmartSpendArt';
import type { ThemeMode } from '../hooks/useTheme';
import type { BootstrapData, NavTab, StorageMode } from '../types/app';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  data: BootstrapData;
  mode: StorageMode;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onToggleTheme: () => void;
  checkedInToday: boolean;
  unclaimedQuestsCount: number;
  busy?: boolean;
  onQuickAdd: () => void;
  onClaimQuest: (questId: string) => void;
  onOpenAuthModal: () => void;
  onResetDemo: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof Home;
  activeClass: string;
  iconBadge: string;
  iconMobileActive: string;
}> = [
  {
    id: 'home',
    label: 'Beranda',
    icon: Home,
    activeClass:
      'border-2 border-b-[4px] border-emerald-500 bg-emerald-100/90 text-emerald-950 dark:border-[#58CC02] dark:bg-[#58CC02]/18 dark:text-[#A3F764]',
    iconBadge:
      'bg-emerald-100 text-emerald-600 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]',
    iconMobileActive: 'text-emerald-600 dark:text-[#7CE82B]',
  },
  {
    id: 'quests',
    label: 'Misi',
    icon: Target,
    activeClass:
      'border-2 border-b-[4px] border-amber-500 bg-amber-100/90 text-amber-950 dark:border-[#FF9600] dark:bg-[#FF9600]/18 dark:text-[#FFC266]',
    iconBadge:
      'bg-amber-100 text-amber-600 dark:bg-[#FF9600]/20 dark:text-[#FFB340]',
    iconMobileActive: 'text-amber-600 dark:text-[#FFB340]',
  },
  {
    id: 'history',
    label: 'Riwayat',
    icon: ReceiptText,
    activeClass:
      'border-2 border-b-[4px] border-sky-500 bg-sky-100/90 text-sky-950 dark:border-[#1CB0F6] dark:bg-[#1CB0F6]/18 dark:text-[#7AD4FF]',
    iconBadge:
      'bg-sky-100 text-sky-600 dark:bg-[#1CB0F6]/20 dark:text-[#52C4FF]',
    iconMobileActive: 'text-sky-600 dark:text-[#52C4FF]',
  },
  {
    id: 'profile',
    label: 'Profil',
    icon: User,
    activeClass:
      'border-2 border-b-[4px] border-violet-500 bg-violet-100/90 text-violet-950 dark:border-[#CE82FF] dark:bg-[#CE82FF]/18 dark:text-[#E5B8FF]',
    iconBadge:
      'bg-violet-100 text-violet-600 dark:bg-[#CE82FF]/20 dark:text-[#D99BFF]',
    iconMobileActive: 'text-violet-600 dark:text-[#D99BFF]',
  },
];

const QUEST_VISUALS = [
  {
    Icon: Flame,
    badge: 'bg-orange-100 text-orange-600 dark:bg-[#FF9600]/20 dark:text-[#FFB340]',
    bar: 'bg-gradient-to-r from-amber-400 to-orange-500',
  },
  {
    Icon: ShieldCheck,
    badge: 'bg-emerald-100 text-emerald-600 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]',
    bar: 'bg-gradient-to-r from-[#58CC02] to-emerald-400',
  },
  {
    Icon: Sparkles,
    badge: 'bg-violet-100 text-violet-600 dark:bg-[#CE82FF]/20 dark:text-[#D99BFF]',
    bar: 'bg-gradient-to-r from-violet-500 to-fuchsia-400',
  },
];

export default function AppShell({
  activeTab,
  onSelectTab,
  data,
  mode,
  theme,
  onSetTheme,
  onToggleTheme,
  checkedInToday,
  unclaimedQuestsCount,
  busy = false,
  onQuickAdd,
  onClaimQuest,
  onOpenAuthModal,
  onResetDemo,
  children,
}: AppShellProps) {
  const [confirmSidebarReset, setConfirmSidebarReset] = useState(false);
  const { user, summary, quests, goals, noSpendToday } = data;

  const mascotMood: MascotMood = summary.isOverDailyBudget
    ? 'alert'
    : noSpendToday || (checkedInToday && user.streak >= 5)
      ? 'excited'
      : 'happy';

  const mascotBubble = summary.isOverDailyBudget
    ? 'Batas harian sempat lewat, tapi tenang—besok kita mulai segar lagi!'
    : noSpendToday
      ? 'Keren parah! No-Spend Day aktif, dompet dan streak-mu aman!'
      : checkedInToday
        ? `Streak ${user.streak} hari aman! Cek Misi Harian buat klaim ekstra koin.`
        : `Ayo catat 1 transaksi atau No-Spend Day buat nyalakan api hari ke-${user.streak + 1}!`;

  const topGoal = goals.find((g) => !g.completed) || goals[0] || null;

  return (
    <div className="app-canvas min-h-screen text-[#14232B] transition-colors duration-200 dark:text-[#F2F7FA]">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[256px] flex-col border-r-2 border-[#D2E1D9] bg-[#F5F9F7] lg:flex dark:border-[#243843] dark:bg-[#16242B]">
        {/* Bespoke Brand Header */}
        <div className="flex h-[70px] items-center gap-3 px-5">
          <SmartSpendLogo className="h-10 w-10 shrink-0 drop-shadow-sm" />
          <div className="min-w-0">
            <span className="block text-[19px] font-extrabold leading-none tracking-[-0.02em] text-[#14232B] dark:text-white">
              Smart<span className="text-emerald-600 dark:text-[#58CC02]">Spend</span>
            </span>
            <span className="mt-0.5 block text-[11px] font-bold tracking-wide text-[#5E7B87] dark:text-[#7894A3]">
              Habit Keuangan
            </span>
          </div>
        </div>

        {/* 4 Colorful Tactile Tabs */}
        <nav className="space-y-2 px-3.5 pt-2" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`btn-tactile flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-[14.5px] font-extrabold transition-all cursor-pointer ${
                  active
                    ? item.activeClass
                    : 'border-2 border-transparent text-[#44616E] hover:bg-[#E7F0EB] hover:text-[#14232B] dark:text-[#A3BAC7] dark:hover:bg-[#1E313B] dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.iconBadge}`}
                  >
                    <Icon className="h-4.5 w-4.5 stroke-[2.3]" />
                  </span>
                  <span>{item.label}</span>
                </span>
                {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                  <span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-[#FF9600] px-1.5 text-[11px] font-extrabold text-white shadow-xs">
                    {unclaimedQuestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Action CTA in Sidebar (fills dead space + instant logging from any tab) */}
        <div className="px-3.5 pt-5">
          <button
            type="button"
            disabled={busy}
            onClick={onQuickAdd}
            title="Catat transaksi baru (Tekan N atau Ctrl+K)"
            className="btn-tactile flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] px-4 py-3 text-[14px] font-extrabold text-[#0B2304] shadow-[0_4px_14px_rgba(88,204,2,0.28)] hover:bg-[#61DA04] disabled:opacity-50 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 stroke-[3]" />
              <span>Catat Cepat</span>
            </span>
            <kbd className="rounded-md bg-black/15 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#0B2304]">
              N
            </kbd>
          </button>
        </div>

        <div className="flex-1" />

        {/* Bottom Level, Theme Switcher & Cloud Status */}
        <div className="space-y-3 border-t-2 border-[#D8E6DF] p-3.5 dark:border-[#243843]">
          {/* Level Card */}
          <div className="rounded-2xl border-2 border-b-[4px] border-violet-300/90 bg-gradient-to-br from-violet-100/90 to-indigo-100/80 p-3.5 dark:border-[#CE82FF]/35 dark:bg-gradient-to-br dark:from-[#2A2240] dark:to-[#1F2940]">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-extrabold text-violet-950 dark:text-[#E5B8FF]">
                Lv.{user.levelInfo.level} · {user.levelInfo.title}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-violet-200/90 dark:bg-black/35">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500 dark:from-[#CE82FF] dark:to-[#8B5CF6]"
                style={{ width: `${Math.max(8, user.levelInfo.progressPercent)}%` }}
              />
            </div>
            <p className="mt-1.5 font-mono text-[11px] font-bold text-violet-700 dark:text-[#C4A8E8]">
              {user.levelInfo.currentLevelXp} / {user.levelInfo.nextLevelXp} XP
            </p>
          </div>

          {/* Interactive Dark / Light Theme Switcher */}
          <div
            role="group"
            aria-label="Pilih tema tampilan"
            className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-[#D2E1D9] bg-[#E8F1EC] p-1 text-[12px] font-extrabold dark:border-[#2A404D] dark:bg-[#111C21]"
          >
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-1.5 transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#223642] text-[#7AD4FF] shadow-xs ring-1 ring-[#1CB0F6]/40'
                  : 'text-[#526E7A] hover:text-[#14232B] dark:text-[#7894A3]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Gelap</span>
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-1.5 transition-all cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-amber-600 shadow-xs ring-1 ring-amber-300'
                  : 'text-[#7894A3] hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Terang</span>
            </button>
          </div>

          <div className="flex items-center justify-between px-1 text-[11.5px]">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 font-bold text-[#44616E] hover:text-emerald-700 transition-colors cursor-pointer dark:text-[#9CB3BF] dark:hover:text-[#7CE82B]"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  mode === 'cloud'
                    ? 'bg-[#58CC02] shadow-[0_0_8px_rgba(88,204,2,0.7)]'
                    : 'bg-[#FFC800] shadow-[0_0_8px_rgba(255,200,0,0.6)]'
                }`}
              />
              <span>{mode === 'cloud' ? 'Cloud D1 Aktif' : 'Mode Demo · Login'}</span>
            </button>
            {mode === 'demo' &&
              (!confirmSidebarReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmSidebarReset(true)}
                  title="Reset data demo ke awal"
                  className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 font-bold text-[#6E8A98] hover:bg-[#E2ECE6] hover:text-[#14232B] transition-colors cursor-pointer dark:hover:bg-[#223540] dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setConfirmSidebarReset(false);
                    }}
                    className="rounded-md bg-[#FF4B4B] px-1.5 py-0.5 text-[10.5px] font-extrabold text-white hover:bg-[#FF6363] cursor-pointer"
                  >
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSidebarReset(false)}
                    className="rounded-md bg-[#DCE8E1] px-1.5 py-0.5 text-[10.5px] font-bold text-[#36525E] hover:bg-[#CBE0D4] cursor-pointer dark:bg-[#253A46] dark:text-[#A3BAC7]"
                  >
                    Batal
                  </button>
                </span>
              ))}
          </div>
        </div>
      </aside>

      {/* Main + Sticky Right Rail Area */}
      <div className="flex min-h-screen flex-col lg:pl-[256px]">
        {/* Sticky Top Gamification Status Bar */}
        <header className="sticky top-0 z-20 border-b-2 border-[#D2E1D9] bg-[#F5F9F7]/90 backdrop-blur-md dark:border-[#243843] dark:bg-[#131F24]/90">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2 lg:hidden">
              <SmartSpendLogo className="h-8 w-8" />
              <span className="text-[16px] font-extrabold tracking-[-0.02em] text-[#14232B] dark:text-white">
                Smart<span className="text-emerald-600 dark:text-[#58CC02]">Spend</span>
              </span>
            </div>

            {/* Desktop active label + Mode CTA */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <span className="text-[14.5px] font-extrabold text-[#36525E] dark:text-[#C5D8E2]">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
              {mode === 'demo' && (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="rounded-full border border-amber-300 bg-amber-100/90 px-3 py-0.5 text-[11.5px] font-extrabold text-amber-800 hover:bg-amber-200/80 transition-colors cursor-pointer dark:border-[#FFC800]/35 dark:bg-[#FFC800]/15 dark:text-[#FFD633] dark:hover:bg-[#FFC800]/25"
                >
                  Mode Demo · Masuk Cloud D1
                </button>
              )}
            </div>

            {/* Colorful Duolingo-style Status Pills + Mobile Theme Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
                title={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
                className="btn-tactile inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#CFE0D7] bg-white text-[#44616E] hover:border-sky-400 hover:text-sky-600 lg:hidden cursor-pointer dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-[#FFD633]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <div
                title={
                  checkedInToday
                    ? `Streak ${user.streak} hari — aman hari ini!`
                    : `Streak ${user.streak} hari — catat transaksi atau No-Spend Day hari ini!`
                }
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[3px] px-3 py-1 text-[13px] font-extrabold transition-colors ${
                  checkedInToday
                    ? 'border-orange-400 bg-orange-100 text-orange-700 dark:border-[#FF9600]/60 dark:bg-[#FF9600]/18 dark:text-[#FFB340]'
                    : 'border-[#CFE0D7] bg-white text-[#526E7A] dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-[#9CB3BF]'
                }`}
              >
                <Flame
                  className={`h-4 w-4 ${
                    checkedInToday
                      ? 'fill-[#FF9600] text-[#FF9600]'
                      : 'text-[#849FA9] dark:text-[#6E8A98]'
                  }`}
                />
                <span className="font-mono">{user.streak}</span>
              </div>

              {user.streakFreezes > 0 && (
                <div
                  title={`${user.streakFreezes} Streak Freeze aktif`}
                  className="hidden items-center gap-1.5 rounded-2xl border-2 border-b-[3px] border-sky-300 bg-sky-100 px-3 py-1 text-[13px] font-extrabold text-sky-700 sm:inline-flex dark:border-[#1CB0F6]/50 dark:bg-[#1CB0F6]/15 dark:text-[#52C4FF]"
                >
                  <Snowflake className="h-3.5 w-3.5 text-sky-500 dark:text-[#1CB0F6]" />
                  <span className="font-mono">{user.streakFreezes}</span>
                </div>
              )}

              <div
                title={`Budget Hearts: ${user.hearts}/5`}
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[3px] border-rose-300 bg-rose-100 px-3 py-1 text-[13px] font-extrabold text-rose-700 dark:border-[#FF4B4B]/50 dark:bg-[#FF4B4B]/16 dark:text-[#FF7878]"
              >
                <Heart className="h-4 w-4 fill-[#FF4B4B] text-[#FF4B4B]" />
                <span className="font-mono">{user.hearts}</span>
              </div>

              <div
                title={`${user.coins} Koin Hemat`}
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[3px] border-amber-300 bg-amber-100 px-3 py-1 text-[13px] font-extrabold text-amber-800 dark:border-[#FFC800]/50 dark:bg-[#FFC800]/16 dark:text-[#FFD633]"
              >
                <Coins className="h-4 w-4 text-amber-500 dark:text-[#FFC800]" />
                <span className="font-mono">{user.coins}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Responsive 2-Column Duolingo Web Workspace */}
        <div className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-1 gap-6 px-4 pt-6 pb-24 sm:px-6 xl:grid-cols-[minmax(0,1fr)_352px] lg:pb-12">
          <main className="min-w-0">{children}</main>

          {/* Sticky Right Rail (Duolingo Web Companion Widgets) */}
          <aside className="hidden xl:block">
            <div className="sticky top-22 space-y-4">
              {/* 1. Mascot & Streak Companion Card */}
              <div
                className={`rounded-3xl border-2 border-b-[5px] p-4.5 shadow-sm ${
                  summary.isOverDailyBudget
                    ? 'border-rose-300 bg-gradient-to-br from-rose-100 via-orange-50 to-white dark:border-[#FF4B4B]/45 dark:bg-gradient-to-br dark:from-[#361D25] dark:via-[#241E28] dark:to-[#1B2C35]'
                    : 'border-amber-300 bg-gradient-to-br from-amber-100 via-yellow-50 to-emerald-50 dark:border-[#FF9600]/45 dark:bg-gradient-to-br dark:from-[#2B281B] dark:via-[#1F2E2A] dark:to-[#1B2C35]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <SmartSpendMascot mood={mascotMood} className="h-18 w-18 shrink-0 drop-shadow-md" />
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11.5px] font-extrabold text-orange-700 ring-1 ring-amber-300 dark:bg-[#FF9600]/20 dark:text-[#FFC266] dark:ring-[#FF9600]/40">
                      <Flame className="h-3.5 w-3.5 fill-[#FF9600] text-[#FF9600]" />
                      <span>Streak {user.streak} Hari</span>
                    </div>
                    <p className="mt-2 text-[13px] font-bold leading-snug text-[#273E47] dark:text-[#D9E6ED]">
                      {mascotBubble}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Live Mini Misi Harian Widget */}
              <div className="rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white p-4.5 shadow-xs dark:border-[#2C4451] dark:bg-[#1B2C35]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[14.5px] font-extrabold text-[#14232B] dark:text-white">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-[#FFC800]/20 dark:text-[#FFD633]">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <span>Misi Hari Ini</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTab('quests')}
                    className="inline-flex items-center gap-0.5 text-[12px] font-extrabold text-sky-600 hover:text-sky-700 cursor-pointer dark:text-[#52C4FF] dark:hover:text-[#8AD8FF]"
                  >
                    <span>Lihat semua</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {quests.map((q, idx) => {
                    const visual = QUEST_VISUALS[idx % QUEST_VISUALS.length];
                    const QIcon = visual.Icon;
                    const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                    return (
                      <div
                        key={q.id}
                        className={`rounded-2xl border-2 p-3 transition-colors ${
                          q.claimed
                            ? 'border-emerald-400 bg-emerald-50/90 dark:border-[#58CC02]/55 dark:bg-[#58CC02]/14'
                            : q.completed
                              ? 'border-amber-300 bg-amber-50/80 dark:border-[#FF9600]/50 dark:bg-[#FF9600]/12'
                              : 'border-[#E0ECE5] bg-[#F5FAF7] dark:border-[#273D49] dark:bg-[#142229]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                                q.claimed
                                  ? 'bg-emerald-500 text-white dark:bg-[#58CC02] dark:text-[#0B2304]'
                                  : visual.badge
                              }`}
                            >
                              {q.claimed ? (
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              ) : (
                                <QIcon className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <span className="truncate text-[12.5px] font-extrabold text-[#1D323D] dark:text-[#E8F1F5]">
                              {q.title}
                            </span>
                          </div>
                          {q.claimed ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-800 dark:bg-[#58CC02]/25 dark:text-[#96F54D]">
                              <Check className="h-3 w-3 stroke-[3]" />
                              Selesai
                            </span>
                          ) : q.completed ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onClaimQuest(q.id)}
                              className="btn-tactile inline-flex shrink-0 items-center gap-1 rounded-xl border-b-2 border-[#CC7800] bg-[#FF9600] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[#FFA826] cursor-pointer"
                            >
                              <Gift className="h-3 w-3" />
                              Klaim
                            </button>
                          ) : (
                            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10.5px] font-extrabold text-amber-800 dark:bg-[#FFC800]/15 dark:text-[#FFD633]">
                              +{q.rewardCoins} 🪙
                            </span>
                          )}
                        </div>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#DCE8E1] dark:bg-[#233742]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              q.completed ? 'bg-[#58CC02]' : visual.bar
                            }`}
                            style={{ width: `${Math.max(pct, q.progress > 0 ? 12 : 4)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Mini Celengan Target Widget */}
              {topGoal && (
                <div className="rounded-3xl border-2 border-b-[5px] border-emerald-300/90 bg-white p-4.5 shadow-xs dark:border-[#58CC02]/35 dark:bg-[#1B2C35]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[14.5px] font-extrabold text-[#14232B] dark:text-white">
                      <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]">
                        <PiggyBank className="h-4 w-4" />
                      </span>
                      <span>Celengan Fokus</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTab('quests')}
                      className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11.5px] font-extrabold text-emerald-700 hover:bg-emerald-200 transition-colors cursor-pointer dark:bg-[#58CC02]/20 dark:text-[#7CE82B] dark:hover:bg-[#58CC02]/30"
                    >
                      + Sisihkan
                    </button>
                  </div>
                  <p className="mt-2.5 truncate text-[13.5px] font-extrabold text-[#1D323D] dark:text-[#EAF3F7]">
                    {topGoal.title}
                  </p>
                  <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-[#132027]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#58CC02] to-teal-400 transition-all duration-500"
                      style={{ width: `${Math.max(4, topGoal.progressPercent)}%` }}
                    />
                  </div>
                  <p className="mt-2 flex items-center justify-between font-mono text-[11.5px] font-bold text-[#526E7A] dark:text-[#8CA8B7]">
                    <span>{formatRupiah(topGoal.currentAmount)}</span>
                    <span className="text-emerald-700 dark:text-[#7CE82B]">
                      {topGoal.progressPercent}%
                    </span>
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Fixed 4-Tab Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#D2E1D9] bg-[#F5F9F7]/95 backdrop-blur-md lg:hidden dark:border-[#243843] dark:bg-[#16242B]/95"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11.5px] font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'text-[#14232B] dark:text-white'
                    : 'text-[#6E8A98] dark:text-[#7894A3]'
                }`}
              >
                <span className="relative">
                  <Icon
                    className={`h-5 w-5 ${
                      active ? item.iconMobileActive : 'text-[#6E8A98] dark:text-[#7894A3]'
                    }`}
                  />
                  {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                    <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF9600] px-1 text-[9.5px] font-extrabold text-white">
                      {unclaimedQuestsCount}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
