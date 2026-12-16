import type { ReactNode } from 'react';
import {
  Coins,
  Flame,
  Heart,
  Home,
  ReceiptText,
  RotateCcw,
  Snowflake,
  Target,
  User,
} from 'lucide-react';
import type { AppUser, NavTab, StorageMode } from '../types/app';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  user: AppUser;
  mode: StorageMode;
  checkedInToday: boolean;
  unclaimedQuestsCount: number;
  onResetDemo: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Beranda', icon: Home },
  { id: 'quests', label: 'Misi', icon: Target },
  { id: 'history', label: 'Riwayat', icon: ReceiptText },
  { id: 'profile', label: 'Profil', icon: User },
];

export default function AppShell({
  activeTab,
  onSelectTab,
  user,
  mode,
  checkedInToday,
  unclaimedQuestsCount,
  onResetDemo,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-950">
      {/* Desktop Left Sidebar (Duolingo / Linear clean navigation) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r border-neutral-200/80 bg-white lg:flex">
        {/* Brand */}
        <div className="flex h-16 items-center gap-2.5 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Flame className="h-4.5 w-4.5 fill-white" />
          </div>
          <div className="min-w-0">
            <span className="block text-[15.5px] font-semibold tracking-[-0.025em] text-neutral-950">
              SmartSpend
            </span>
          </div>
        </div>

        {/* 4 Main Tabs */}
        <nav className="flex-1 space-y-1 px-3 pt-2" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80'
                    : 'text-neutral-600 hover:bg-neutral-100/80 hover:text-neutral-950'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      active ? 'text-emerald-600' : 'text-neutral-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-semibold text-white">
                    {unclaimedQuestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Level & Mode Card */}
        <div className="border-t border-neutral-200/80 p-3.5 space-y-3">
          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/80 p-3">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-semibold text-neutral-900">
                Lv.{user.levelInfo.level} · {user.levelInfo.title}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                style={{ width: `${user.levelInfo.progressPercent}%` }}
              />
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-neutral-500">
              {user.levelInfo.currentLevelXp} / {user.levelInfo.nextLevelXp} XP
            </p>
          </div>

          <div className="flex items-center justify-between px-1 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-neutral-500">
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'cloud' ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              <span>{mode === 'cloud' ? 'Akun Cloud D1' : 'Mode Demo Lokal'}</span>
            </span>
            {mode === 'demo' && (
              <button
                type="button"
                onClick={onResetDemo}
                title="Reset data demo ke awal"
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-[236px]">
        {/* Sticky Top Gamification Status Bar (Duolingo Habit Strip) */}
        <header className="sticky top-0 z-20 border-b border-neutral-200/80 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
            {/* Mobile brand mark */}
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Flame className="h-4 w-4 fill-white" />
              </div>
              <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-neutral-950">
                SmartSpend
              </span>
            </div>

            {/* Desktop active section label */}
            <div className="hidden items-center gap-2 lg:flex">
              <span className="text-[13px] font-medium text-neutral-500">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </div>

            {/* Live Duolingo-style Status Pills: Streak, Freeze, Hearts, Coins */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Streak */}
              <div
                title={
                  checkedInToday
                    ? `Streak ${user.streak} hari — hari ini sudah aman!`
                    : `Streak ${user.streak} hari — catat transaksi atau No-Spend Day hari ini agar terus menyala!`
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px] font-semibold transition-colors ${
                  checkedInToday
                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-600'
                }`}
              >
                <Flame
                  className={`h-3.5 w-3.5 ${
                    checkedInToday
                      ? 'fill-amber-500 text-amber-500'
                      : 'text-neutral-400'
                  }`}
                />
                <span className="font-mono">{user.streak}</span>
              </div>

              {/* Streak Freeze indicator (shown if user owns >= 1) */}
              {user.streakFreezes > 0 && (
                <div
                  title={`${user.streakFreezes} Streak Freeze aktif — melindungimu jika terlewat 1 hari`}
                  className="hidden items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[12px] font-semibold text-sky-700 sm:inline-flex"
                >
                  <Snowflake className="h-3.5 w-3.5 text-sky-500" />
                  <span className="font-mono">{user.streakFreezes}</span>
                </div>
              )}

              {/* Budget Hearts */}
              <div
                title={`Budget Hearts: ${user.hearts}/5 — berkurang jika belanja hari ini melewati batas harian`}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/90 bg-rose-50/70 px-2.5 py-1 text-[12.5px] font-semibold text-rose-700"
              >
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                <span className="font-mono">{user.hearts}</span>
              </div>

              {/* Coins */}
              <div
                title={`${user.coins} Koin Hemat — bisa ditukar di tab Misi`}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[12.5px] font-semibold text-neutral-800"
              >
                <Coins className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-mono">{user.coins}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Fixed 4-Tab Bottom Navigation (Spotify / Duolingo mobile feel) */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200/90 bg-white/95 backdrop-blur-md lg:hidden"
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
                className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-emerald-700' : 'text-neutral-500'
                }`}
              >
                <span className="relative">
                  <Icon className={`h-5 w-5 ${active ? 'text-emerald-600' : 'text-neutral-400'}`} />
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
