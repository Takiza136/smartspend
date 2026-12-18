import type { ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Flame,
  Gift,
  Heart,
  Home,
  PiggyBank,
  ReceiptText,
  RotateCcw,
  Snowflake,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { SmartSpendLogo, SmartSpendMascot, type MascotMood } from './SmartSpendArt';
import type { BootstrapData, NavTab, StorageMode } from '../types/app';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  data: BootstrapData;
  mode: StorageMode;
  checkedInToday: boolean;
  unclaimedQuestsCount: number;
  busy?: boolean;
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
  iconActive: string;
}> = [
  {
    id: 'home',
    label: 'Beranda',
    icon: Home,
    activeClass: 'border-2 border-b-[3px] border-emerald-400 bg-emerald-50 text-emerald-800',
    iconActive: 'text-emerald-600',
  },
  {
    id: 'quests',
    label: 'Misi',
    icon: Target,
    activeClass: 'border-2 border-b-[3px] border-amber-400 bg-amber-50 text-amber-900',
    iconActive: 'text-amber-500',
  },
  {
    id: 'history',
    label: 'Riwayat',
    icon: ReceiptText,
    activeClass: 'border-2 border-b-[3px] border-sky-400 bg-sky-50 text-sky-900',
    iconActive: 'text-sky-600',
  },
  {
    id: 'profile',
    label: 'Profil',
    icon: User,
    activeClass: 'border-2 border-b-[3px] border-violet-400 bg-violet-50 text-violet-900',
    iconActive: 'text-violet-600',
  },
];

export default function AppShell({
  activeTab,
  onSelectTab,
  data,
  mode,
  checkedInToday,
  unclaimedQuestsCount,
  busy = false,
  onClaimQuest,
  onOpenAuthModal,
  onResetDemo,
  children,
}: AppShellProps) {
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
    <div className="min-h-screen bg-[#F5F7FA] text-neutral-950">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r-2 border-neutral-200/80 bg-white lg:flex">
        {/* Bespoke Brand Header */}
        <div className="flex h-16 items-center gap-2.5 px-5">
          <SmartSpendLogo className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[17px] font-bold tracking-[-0.03em] text-neutral-950">
              Smart<span className="text-emerald-600">Spend</span>
            </span>
          </div>
        </div>

        {/* 4 Colorful Tactile Tabs */}
        <nav className="flex-1 space-y-2 px-3 pt-2" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-[14px] font-semibold transition-all cursor-pointer ${
                  active
                    ? item.activeClass
                    : 'border-2 border-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 ${active ? item.iconActive : 'text-neutral-400'}`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-white shadow-xs">
                    {unclaimedQuestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Level & Mode Card */}
        <div className="border-t-2 border-neutral-100 p-3.5 space-y-3">
          <div className="rounded-2xl border-2 border-violet-200/80 bg-gradient-to-br from-violet-50 to-indigo-50/70 p-3.5">
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="font-bold text-violet-950">
                Lv.{user.levelInfo.level} · {user.levelInfo.title}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-violet-200/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-500"
                style={{ width: `${Math.max(6, user.levelInfo.progressPercent)}%` }}
              />
            </div>
            <p className="mt-1.5 font-mono text-[11px] font-semibold text-violet-700">
              {user.levelInfo.currentLevelXp} / {user.levelInfo.nextLevelXp} XP
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-[11.5px]">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 font-semibold text-neutral-600 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'cloud' ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              <span>{mode === 'cloud' ? 'Cloud D1 Aktif' : 'Mode Demo · Login'}</span>
            </button>
            {mode === 'demo' && (
              <button
                type="button"
                onClick={onResetDemo}
                title="Reset data demo ke awal"
                className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main + Sticky Right Rail Area */}
      <div className="flex min-h-screen flex-col lg:pl-[240px]">
        {/* Sticky Top Gamification Status Bar */}
        <header className="sticky top-0 z-20 border-b-2 border-neutral-200/80 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-15 max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2 lg:hidden">
              <SmartSpendLogo className="h-8 w-8" />
              <span className="text-[15.5px] font-bold tracking-[-0.025em] text-neutral-950">
                Smart<span className="text-emerald-600">Spend</span>
              </span>
            </div>

            {/* Desktop active label */}
            <div className="hidden items-center gap-2 lg:flex">
              <span className="text-[13.5px] font-semibold text-neutral-500">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
              {mode === 'demo' && (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                >
                  Mode Demo · Masuk Cloud D1
                </button>
              )}
            </div>

            {/* Colorful Duolingo-style Status Pills */}
            <div className="flex items-center gap-2">
              <div
                title={
                  checkedInToday
                    ? `Streak ${user.streak} hari — aman hari ini!`
                    : `Streak ${user.streak} hari — catat transaksi atau No-Spend Day hari ini!`
                }
                className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[13px] font-bold transition-colors ${
                  checkedInToday
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-600'
                }`}
              >
                <Flame
                  className={`h-4 w-4 ${
                    checkedInToday
                      ? 'fill-orange-500 text-orange-500'
                      : 'text-neutral-400'
                  }`}
                />
                <span className="font-mono">{user.streak}</span>
              </div>

              {user.streakFreezes > 0 && (
                <div
                  title={`${user.streakFreezes} Streak Freeze aktif`}
                  className="hidden items-center gap-1 rounded-full border-2 border-sky-200 bg-sky-50 px-2.5 py-1 text-[12.5px] font-bold text-sky-700 sm:inline-flex"
                >
                  <Snowflake className="h-3.5 w-3.5 text-sky-500" />
                  <span className="font-mono">{user.streakFreezes}</span>
                </div>
              )}

              <div
                title={`Budget Hearts: ${user.hearts}/5`}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-rose-200 bg-rose-50 px-3 py-1 text-[13px] font-bold text-rose-700"
              >
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                <span className="font-mono">{user.hearts}</span>
              </div>

              <div
                title={`${user.coins} Koin Hemat`}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-yellow-50 px-3 py-1 text-[13px] font-bold text-amber-800"
              >
                <Coins className="h-4 w-4 text-amber-500" />
                <span className="font-mono">{user.coins}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Responsive 2-Column Duolingo Web Workspace (eliminates empty desktop margins!) */}
        <div className="mx-auto grid w-full max-w-[1120px] flex-1 grid-cols-1 gap-6 px-4 pt-6 pb-24 sm:px-6 xl:grid-cols-[minmax(0,1fr)_328px] lg:pb-12">
          <main className="min-w-0">{children}</main>

          {/* Sticky Right Rail (Duolingo Web Companion Widgets) */}
          <aside className="hidden xl:block">
            <div className="sticky top-20 space-y-4">
              {/* 1. Mascot & Streak Companion Card */}
              <div
                className={`rounded-3xl border-2 border-b-4 p-4 ${
                  summary.isOverDailyBudget
                    ? 'border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50/70'
                    : 'border-amber-200 bg-gradient-to-br from-amber-50 via-yellow-50/80 to-emerald-50/50'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <SmartSpendMascot mood={mascotMood} className="h-16 w-16 shrink-0" />
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200/80">
                      <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                      <span>Streak {user.streak} Hari</span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] font-medium leading-snug text-neutral-700">
                      {mascotBubble}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Live Mini Misi Harian Widget */}
              <div className="rounded-3xl border-2 border-b-4 border-neutral-200/90 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-neutral-900">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>Misi Hari Ini</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTab('quests')}
                    className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-sky-600 hover:text-sky-700 cursor-pointer"
                  >
                    <span>Lihat</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {quests.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[12px] font-semibold text-neutral-800">
                          {q.title}
                        </span>
                        {q.claimed ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                            <Check className="h-3 w-3" />
                            OK
                          </span>
                        ) : q.completed ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onClaimQuest(q.id)}
                            className="btn-tactile inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10.5px] font-bold text-white hover:bg-amber-400 cursor-pointer"
                          >
                            <Gift className="h-3 w-3" />
                            Klaim
                          </button>
                        ) : (
                          <span className="shrink-0 font-mono text-[10.5px] font-semibold text-neutral-400">
                            +{q.rewardCoins} 🪙
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            q.completed ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${Math.min(100, (q.progress / q.target) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Mini Celengan Target Widget */}
              {topGoal && (
                <div className="rounded-3xl border-2 border-b-4 border-emerald-200/90 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-neutral-900">
                      <PiggyBank className="h-4 w-4 text-emerald-600" />
                      <span>Celengan Fokus</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTab('quests')}
                      className="text-[11.5px] font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      + Sisihkan
                    </button>
                  </div>
                  <p className="mt-2 truncate text-[13px] font-semibold text-neutral-800">
                    {topGoal.title}
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                      style={{ width: `${topGoal.progressPercent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 flex items-center justify-between font-mono text-[11px] font-medium text-neutral-500">
                    <span>{formatRupiah(topGoal.currentAmount)}</span>
                    <span className="font-bold text-emerald-700">{topGoal.progressPercent}%</span>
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
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-neutral-200/90 bg-white/95 backdrop-blur-md lg:hidden"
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
                className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active ? 'text-neutral-950' : 'text-neutral-400'
                }`}
              >
                <span className="relative">
                  <Icon className={`h-5 w-5 ${active ? item.iconActive : 'text-neutral-400'}`} />
                  {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                    <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9.5px] font-bold text-white">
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
