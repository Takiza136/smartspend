import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Flame,
  Gift,
  Globe,
  Heart,
  Home,
  Moon,
  PiggyBank,
  Plus,
  ReceiptText,
  RotateCcw,
  Snowflake,
  Sparkles,
  Sun,
  Target,
  User,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getLocalizedLevelTitle,
  getLocalizedQuestText,
  SUPPORTED_LANGUAGES,
} from '../i18n';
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
  const { lang, setLang, t } = useLanguage();
  const [confirmSidebarReset, setConfirmSidebarReset] = useState(false);
  const { user, summary, quests, goals, noSpendToday } = data;

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: typeof Home;
    activeIconColor: string;
  }> = [
    {
      id: 'home',
      label: t.shell.nav.home,
      icon: Home,
      activeIconColor: 'text-[#2F7D12] dark:text-[#9FE870]',
    },
    {
      id: 'quests',
      label: t.shell.nav.quests,
      icon: Target,
      activeIconColor: 'text-[#D97706] dark:text-[#F5B841]',
    },
    {
      id: 'history',
      label: t.shell.nav.history,
      icon: ReceiptText,
      activeIconColor: 'text-[#0284C7] dark:text-[#60B8F5]',
    },
    {
      id: 'profile',
      label: t.shell.nav.profile,
      icon: User,
      activeIconColor: 'text-[#1C1F1D] dark:text-white',
    },
  ];

  const mascotMood: MascotMood = summary.isOverDailyBudget
    ? 'alert'
    : noSpendToday || (checkedInToday && user.streak >= 5)
      ? 'excited'
      : 'happy';

  const mascotBubble = summary.isOverDailyBudget
    ? t.shell.mascot.overBudget
    : noSpendToday
      ? t.shell.mascot.noSpend
      : checkedInToday
        ? t.shell.mascot.checkedIn(user.streak)
        : t.shell.mascot.pending(user.streak + 1);

  const topGoal = goals.find((g) => !g.completed) || goals[0] || null;
  const levelTitle = getLocalizedLevelTitle(user.levelInfo.level, user.levelInfo.title, t);

  return (
    <div className="app-canvas min-h-screen text-[#1C1F1D] transition-colors duration-200 dark:text-[#F1F3F2]">
      {/* Desktop Left Sidebar — Warm Sand Paper (Light) / Calm Charcoal (Dark) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-[#E2DACB] bg-[#EFEAE0] lg:flex dark:border-[#2A2D2F] dark:bg-[#1A1C1E]">
        {/* Brand Header */}
        <div className="flex h-[68px] items-center gap-3 px-5">
          <SmartSpendLogo className="h-9 w-9 shrink-0" />
          <div className="min-w-0">
            <span className="block text-[18px] font-extrabold leading-none tracking-[-0.025em] text-[#1C1F1D] dark:text-white">
              Smart<span className="text-[#2F7D12] dark:text-[#9FE870]">Spend</span>
            </span>
            <span className="mt-0.5 block text-[11px] font-bold text-[#757872] dark:text-[#8E9396]">
              {t.meta.brandSubtitle}
            </span>
          </div>
        </div>

        {/* Clean Tactile Navigation */}
        <nav className="space-y-1.5 px-3.5 pt-2" aria-label={t.shell.nav.ariaMain}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`btn-tactile flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-[14.5px] font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'border border-[#DCD4C6] border-b-[3px] border-b-[#CFC5B4] bg-white text-[#1C1F1D] dark:border-[#363A3D] dark:border-b-[#242729] dark:bg-[#25282B] dark:text-white'
                    : 'border border-transparent text-[#555954] hover:bg-[#E5DFD3] hover:text-[#1C1F1D] dark:text-[#9BA0A3] dark:hover:bg-[#232628] dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[19px] w-[19px] stroke-[2.2] ${
                      active ? item.activeIconColor : 'text-[#7A7E78] dark:text-[#7D8285]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EA6A12] px-1.5 text-[11px] font-extrabold text-white">
                    {unclaimedQuestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Fresh Flat Signature Primary CTA */}
        <div className="px-3.5 pt-5">
          <button
            type="button"
            disabled={busy}
            onClick={onQuickAdd}
            title={t.shell.quickAddTitle}
            className="btn-tactile flex w-full items-center justify-between gap-2 rounded-xl border border-[#78C946] border-b-[3px] bg-[#9FE870] px-4 py-2.5 text-[13.5px] font-extrabold text-[#163300] hover:bg-[#AEF082] disabled:opacity-50 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4.5 w-4.5 stroke-[2.8]" />
              <span>{t.shell.quickAdd}</span>
            </span>
            <kbd className="rounded-md bg-[#163300]/12 px-1.5 py-0.5 font-mono text-[10.5px] font-extrabold text-[#163300]">
              N
            </kbd>
          </button>
        </div>

        <div className="flex-1" />

        {/* Bottom Level, Language, Theme Switcher & Cloud Status */}
        <div className="space-y-2.5 border-t border-[#E2DACB] p-3.5 dark:border-[#2A2D2F]">
          {/* Calm Neutral Level Card */}
          <div className="rounded-xl border border-[#DFD8CA] bg-white p-3.5 dark:border-[#2E3235] dark:bg-[#1E2022]">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-extrabold text-[#1C1F1D] dark:text-white">
                Lv.{user.levelInfo.level} · {levelTitle}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#2B2F32]">
              <div
                className="h-full rounded-full bg-[#2F7D12] transition-all duration-500 dark:bg-[#9FE870]"
                style={{ width: `${Math.max(8, user.levelInfo.progressPercent)}%` }}
              />
            </div>
            <p className="mt-1.5 font-mono text-[11px] font-bold text-[#6C706A] dark:text-[#969B9E]">
              {user.levelInfo.currentLevelXp} / {user.levelInfo.nextLevelXp} XP
            </p>
          </div>

          {/* Compact Language Switcher (ID / EN) */}
          <div
            role="group"
            aria-label={t.shell.languageAria}
            className="grid grid-cols-2 gap-1 rounded-xl border border-[#DDD5C7] bg-[#E5DFD3] p-1 text-[12px] font-extrabold dark:border-[#2C2F31] dark:bg-[#141617]"
          >
            {SUPPORTED_LANGUAGES.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-colors cursor-pointer ${
                  lang === opt.code
                    ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#26292B] dark:text-white'
                    : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5 opacity-70" />
                <span>{opt.shortLabel}</span>
              </button>
            ))}
          </div>

          {/* Crisp Light / Dark Switcher */}
          <div
            role="group"
            aria-label={t.shell.themeAria}
            className="grid grid-cols-2 gap-1 rounded-xl border border-[#DDD5C7] bg-[#E5DFD3] p-1 text-[12px] font-extrabold dark:border-[#2C2F31] dark:bg-[#141617]"
          >
            <button
              type="button"
              onClick={() => onSetTheme('light')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-[#1C1F1D] shadow-2xs'
                  : 'text-[#8E9396] hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5 text-[#D97706]" />
              <span>{t.shell.themeLight}</span>
            </button>
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#26292B] text-white shadow-2xs'
                  : 'text-[#666A64] hover:text-[#1C1F1D]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>{t.shell.themeDark}</span>
            </button>
          </div>

          <div className="flex items-center justify-between px-1 text-[11.5px]">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 font-bold text-[#555954] hover:text-[#163300] transition-colors cursor-pointer dark:text-[#9BA0A3] dark:hover:text-[#9FE870]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'cloud' ? 'bg-[#2F7D12] dark:bg-[#9FE870]' : 'bg-[#D97706]'
                }`}
              />
              <span>{mode === 'cloud' ? t.shell.cloudActive : t.shell.demoLogin}</span>
            </button>
            {mode === 'demo' &&
              (!confirmSidebarReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmSidebarReset(true)}
                  title={t.shell.resetTitle}
                  className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 font-bold text-[#7A7E78] hover:bg-[#E2DBD0] hover:text-[#1C1F1D] transition-colors cursor-pointer dark:text-[#8E9396] dark:hover:bg-[#26292B] dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t.shell.reset}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setConfirmSidebarReset(false);
                    }}
                    className="rounded-md bg-[#DC2626] px-1.5 py-0.5 text-[10.5px] font-extrabold text-white hover:bg-[#EF4444] cursor-pointer"
                  >
                    {t.common.yes}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSidebarReset(false)}
                    className="rounded-md bg-[#DFD8CA] px-1.5 py-0.5 text-[10.5px] font-bold text-[#444844] hover:bg-[#D3CBB9] cursor-pointer dark:bg-[#2B2F32] dark:text-[#C5CBC7]"
                  >
                    {t.common.cancel}
                  </button>
                </span>
              ))}
          </div>
        </div>
      </aside>

      {/* Main + Sticky Right Rail Area */}
      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        {/* Sticky Top Status Bar */}
        <header className="sticky top-0 z-20 border-b border-[#E5DED2] bg-[#F6F3EC]/92 backdrop-blur-md dark:border-[#2A2D2F] dark:bg-[#151718]/92">
          <div className="mx-auto flex h-15 max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6">
            {/* Mobile Brand */}
            <div className="flex items-center gap-2 lg:hidden">
              <SmartSpendLogo className="h-8 w-8" />
              <span className="text-[16px] font-extrabold tracking-[-0.02em] text-[#1C1F1D] dark:text-white">
                Smart<span className="text-[#2F7D12] dark:text-[#9FE870]">Spend</span>
              </span>
            </div>

            {/* Desktop active label + Mode CTA */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <span className="text-[14px] font-extrabold text-[#4A4E49] dark:text-[#C4C9C7]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
              {mode === 'demo' && (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="rounded-full border border-[#DFD8CA] bg-white px-3 py-0.5 text-[11.5px] font-bold text-[#5C615D] hover:border-[#163300] hover:text-[#163300] transition-colors cursor-pointer dark:border-[#323639] dark:bg-[#1E2022] dark:text-[#B4B9BC] dark:hover:border-[#9FE870] dark:hover:text-[#9FE870]"
                >
                  {t.shell.demoCtaTop}
                </button>
              )}
            </div>

            {/* Clean Neutral-Bordered Status Pills */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
                aria-label={t.shell.languageAria}
                title={t.shell.languageAria}
                className="btn-tactile inline-flex h-8.5 items-center justify-center rounded-xl border border-[#DFD8CA] bg-white px-2 font-mono text-[11.5px] font-extrabold text-[#4A4E49] hover:border-[#B8AFA0] lg:hidden cursor-pointer dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#E5E8E6]"
              >
                {lang.toUpperCase()}
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? t.shell.switchToLight : t.shell.switchToDark}
                title={theme === 'dark' ? t.shell.switchToLight : t.shell.switchToDark}
                className="btn-tactile inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-[#DFD8CA] bg-white text-[#4A4E49] hover:border-[#B8AFA0] lg:hidden cursor-pointer dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#E5E8E6]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[#F5B841]" /> : <Moon className="h-4 w-4" />}
              </button>

              <div
                title={
                  checkedInToday
                    ? t.shell.streakActiveTitle(user.streak)
                    : t.shell.streakPendingTitle(user.streak)
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DACB] border-b-2 bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#1C1F1D] dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#F1F3F2]"
              >
                <Flame
                  className={`h-4 w-4 ${
                    checkedInToday
                      ? 'fill-[#EA6A12] text-[#EA6A12]'
                      : 'text-[#A0A49E] dark:text-[#666B6E]'
                  }`}
                />
                <span className="font-mono">{user.streak}</span>
              </div>

              {user.streakFreezes > 0 && (
                <div
                  title={t.shell.freezeActiveTitle(user.streakFreezes)}
                  className="hidden items-center gap-1.5 rounded-xl border border-[#E2DACB] border-b-2 bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#1C1F1D] sm:inline-flex dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#F1F3F2]"
                >
                  <Snowflake className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#60B8F5]" />
                  <span className="font-mono">{user.streakFreezes}</span>
                </div>
              )}

              <div
                title={t.shell.heartsTitle(user.hearts)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DACB] border-b-2 bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#1C1F1D] dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#F1F3F2]"
              >
                <Heart className="h-4 w-4 fill-[#E5484D] text-[#E5484D]" />
                <span className="font-mono">{user.hearts}</span>
              </div>

              <div
                title={t.shell.coinsTitle(user.coins)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DACB] border-b-2 bg-white px-2.5 py-1 text-[13px] font-extrabold text-[#1C1F1D] dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#F1F3F2]"
              >
                <Coins className="h-4 w-4 text-[#D98A00] dark:text-[#F5B841]" />
                <span className="font-mono">{user.coins}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Responsive 2-Column Editorial Workspace */}
        <div className="mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 gap-6 px-4 pt-6 pb-24 sm:px-6 xl:grid-cols-[minmax(0,1fr)_336px] lg:pb-12">
          <main className="min-w-0">{children}</main>

          {/* Sticky Right Rail */}
          <aside className="hidden xl:block">
            <div className="sticky top-21 space-y-4">
              {/* 1. Mascot & Streak Card */}
              <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
                <div className="flex items-center gap-3.5">
                  <SmartSpendMascot mood={mascotMood} className="h-16 w-16 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold text-[#C2540A] dark:text-[#F59E56]">
                      <Flame className="h-3.5 w-3.5 fill-[#EA6A12] text-[#EA6A12]" />
                      <span>{t.shell.streakHeading(user.streak)}</span>
                    </span>
                    <p className="mt-1 rounded-xl bg-[#F8F5EE] px-3 py-2 text-[12.5px] font-bold leading-snug text-[#3A3E3A] dark:bg-[#151718] dark:text-[#D1D6D3]">
                      {mascotBubble}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Live Mini Quests Widget */}
              <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4.5 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[14.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                    <Sparkles className="h-4 w-4 text-[#D98A00] dark:text-[#F5B841]" />
                    <span>{t.shell.todayQuestsTitle}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTab('quests')}
                    className="inline-flex items-center gap-0.5 text-[12px] font-extrabold text-[#5C615D] hover:text-[#163300] cursor-pointer dark:text-[#9BA0A3] dark:hover:text-[#9FE870]"
                  >
                    <span>{t.shell.viewAll}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {quests.map((q) => {
                    const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
                    const qText = getLocalizedQuestText(q, t);
                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-3 transition-colors ${
                          q.claimed
                            ? 'border-[#C4E8A8] bg-[#F1FAE9] dark:border-[#324D24] dark:bg-[#1B2618]'
                            : q.completed
                              ? 'border-[#F3D79B] bg-[#FEF9EC] dark:border-[#4D3D1C] dark:bg-[#262117]'
                              : 'border-[#EAE4D8] bg-[#F8F5EE] dark:border-[#2A2D2F] dark:bg-[#16181A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[12.5px] font-extrabold text-[#1C1F1D] dark:text-[#ECEFEE]">
                            {qText.title}
                          </span>
                          {q.claimed ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#2F7D12] px-2 py-0.5 text-[10.5px] font-extrabold text-white dark:bg-[#9FE870] dark:text-[#163300]">
                              <Check className="h-3 w-3 stroke-[3]" />
                              {t.shell.done}
                            </span>
                          ) : q.completed ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onClaimQuest(q.id)}
                              className="btn-tactile inline-flex shrink-0 items-center gap-1 rounded-lg border-b-2 border-[#B86800] bg-[#EA8C00] px-2.5 py-0.5 text-[11px] font-extrabold text-white hover:bg-[#F59E0B] cursor-pointer"
                            >
                              <Gift className="h-3 w-3" />
                              {t.shell.claim}
                            </button>
                          ) : (
                            <span className="shrink-0 font-mono text-[11px] font-extrabold text-[#757872] dark:text-[#969B9E]">
                              +{q.rewardCoins} {t.common.coinsUnit}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#2A2D2F]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              q.claimed
                                ? 'bg-[#2F7D12] dark:bg-[#9FE870]'
                                : q.completed
                                  ? 'bg-[#EA8C00]'
                                  : 'bg-[#B8B0A0] dark:bg-[#4A4F52]'
                            }`}
                            style={{ width: `${Math.max(pct, q.progress > 0 ? 12 : 4)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Mini Focus Goal Widget */}
              {topGoal && (
                <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4.5 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[14.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                      <PiggyBank className="h-4 w-4 text-[#2F7D12] dark:text-[#9FE870]" />
                      <span>{t.shell.focusGoalTitle}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTab('quests')}
                      className="text-[12px] font-extrabold text-[#2F7D12] hover:underline cursor-pointer dark:text-[#9FE870]"
                    >
                      {t.shell.setAside}
                    </button>
                  </div>
                  <p className="mt-2.5 truncate text-[13.5px] font-extrabold text-[#1C1F1D] dark:text-[#ECEFEE]">
                    {topGoal.title}
                  </p>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#2A2D2F]">
                    <div
                      className="h-full rounded-full bg-[#2F7D12] transition-all duration-500 dark:bg-[#9FE870]"
                      style={{ width: `${Math.max(4, topGoal.progressPercent)}%` }}
                    />
                  </div>
                  <p className="mt-2 flex items-center justify-between font-mono text-[11.5px] font-bold text-[#6C706A] dark:text-[#969B9E]">
                    <span>{formatRupiah(topGoal.currentAmount)}</span>
                    <span className="font-extrabold text-[#2F7D12] dark:text-[#9FE870]">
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
        aria-label={t.shell.nav.ariaBottom}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2DACB] bg-[#EFEAE0]/95 backdrop-blur-md lg:hidden dark:border-[#2A2D2F] dark:bg-[#1A1C1E]/95"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11.5px] font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1C1F1D] dark:text-white'
                    : 'text-[#7A7E78] dark:text-[#84898C]'
                }`}
              >
                <span className="relative">
                  <Icon
                    className={`h-5 w-5 ${
                      active ? item.activeIconColor : 'text-[#7A7E78] dark:text-[#84898C]'
                    }`}
                  />
                  {item.id === 'quests' && unclaimedQuestsCount > 0 && (
                    <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EA6A12] px-1 text-[9.5px] font-extrabold text-white">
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
