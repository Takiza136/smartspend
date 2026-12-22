import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Coins,
  Download,
  Flame,
  Globe,
  Lock,
  LogOut,
  RotateCcw,
  Settings2,
  Shield,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import {
  formatLocalizedMonth,
  getLocalizedBadgeText,
  getLocalizedLevelTitle,
  SUPPORTED_LANGUAGES,
} from '../i18n';
import AnalyticsCharts from './AnalyticsCharts';
import { SmartSpendMascot } from './SmartSpendArt';
import type { BootstrapData, StorageMode } from '../types/app';

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1 + deltaMonths, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

interface ProfileTabProps {
  data: BootstrapData;
  mode: StorageMode;
  busy?: boolean;
  onChangeMonth: (nextMonth: string) => void;
  onOpenAuthModal: () => void;
  onLogout: () => Promise<void> | void;
  onSaveSettings: (payload: { name: string; dailyBudget: number }) => Promise<void> | void;
  onExportJson: () => void;
  onImportJson: (rawText: string) => void;
  onResetAll: () => Promise<void> | void;
}

export default function ProfileTab({
  data,
  mode,
  busy = false,
  onChangeMonth,
  onOpenAuthModal,
  onLogout,
  onSaveSettings,
  onExportJson,
  onImportJson,
  onResetAll,
}: ProfileTabProps) {
  const { lang, setLang, t } = useLanguage();
  const { user, summary, badges, month } = data;
  const [nameInput, setNameInput] = useState(user.name);
  const [budgetInput, setBudgetInput] = useState(String(user.dailyBudget));
  const [confirmReset, setConfirmReset] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameInput(user.name);
    setBudgetInput(String(user.dailyBudget));
  }, [user.name, user.dailyBudget]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const levelTitle = getLocalizedLevelTitle(user.levelInfo.level, user.levelInfo.title, t);

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericBudget = Number(budgetInput.trim());
    if (
      nameInput.trim().length < 2 ||
      !Number.isInteger(numericBudget) ||
      numericBudget < 1000 ||
      numericBudget > 1_000_000_000_000
    ) {
      return;
    }
    await onSaveSettings({ name: nameInput.trim(), dailyBudget: numericBudget });
  };

  return (
    <div className="space-y-6">
      {/* 1. Floating Open Profile Header */}
      <section className="flex flex-col items-center pt-2 text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full text-[#DDD2F7] dark:text-[#332A45]"
          >
            <path
              fill="currentColor"
              d="M50 4c5.8 0 10.6 4.4 12.2 9.8 4.8-3.2 11.4-2.8 15.6 1.4s4.6 10.8 1.4 15.6C84.6 32.4 89 37.2 89 43c0 5.8-4.4 10.6-9.8 12.2 3.2 4.8 2.8 11.4-1.4 15.6s-10.8 4.6-15.6 1.4C60.6 77.6 55.8 82 50 82s-10.6-4.4-12.2-9.8c-4.8 3.2-11.4 2.8-15.6-1.4s-4.6-10.8-1.4-15.6C15.4 53.6 11 48.8 11 43c0-5.8 4.4-10.6 9.8-12.2-3.2-4.8-2.8-11.4 1.4-15.6s10.8-4.6 15.6-1.4C39.4 8.4 44.2 4 50 4Z"
              transform="translate(0 7)"
            />
          </svg>
          <SmartSpendMascot mood="excited" className="relative h-17 w-17" />
        </div>

        <h1 className="mt-2.5 text-[27px] font-extrabold tracking-[-0.025em] text-[#1C1F1D] dark:text-white">
          {user.name}
        </h1>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-[13px] font-bold text-[#5C615D] dark:text-[#969B9E]">
          <span>
            Lv.{user.levelInfo.level} · {levelTitle}
          </span>
          <span className="text-[#CFC6B8] dark:text-[#3A3E42]">•</span>
          <span>{mode === 'cloud' ? user.email : t.profile.demoModeLabel}</span>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E2DACB] bg-white px-3.5 py-1.5 dark:border-[#2E3235] dark:bg-[#1E2022]">
            <div className="h-2 w-24 overflow-hidden rounded-full bg-[#EAE4D8] dark:bg-[#2A2D2F]">
              <div
                className="h-full rounded-full bg-[#2F7D12] transition-all duration-500 dark:bg-[#9FE870]"
                style={{ width: `${Math.max(8, user.levelInfo.progressPercent)}%` }}
              />
            </div>
            <span className="font-mono text-[11.5px] font-extrabold text-[#1C1F1D] dark:text-[#ECEFEE]">
              {user.xp} XP
            </span>
          </div>

          {mode === 'cloud' ? (
            <button
              type="button"
              disabled={busy}
              onClick={onLogout}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-[#DCD4C6] border-b-2 bg-white px-4 py-1.5 text-[12.5px] font-extrabold text-[#1C1F1D] hover:bg-[#EFEAE0] cursor-pointer dark:border-[#323639] dark:bg-[#1E2022] dark:text-white dark:hover:bg-[#26292B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.profile.logout}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-[#78C946] border-b-[3px] bg-[#9FE870] px-4 py-1.5 text-[12.5px] font-extrabold text-[#163300] hover:bg-[#AEF082] cursor-pointer"
            >
              <Cloud className="h-3.5 w-3.5" />
              <span>{t.profile.loginCloud}</span>
            </button>
          )}
        </div>

        {/* 4 Individual Bento Stat Tiles */}
        <div className="mt-6 grid w-full grid-cols-2 gap-3 text-left sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF1E6] text-[#EA6A12] dark:bg-[#2F2117] dark:text-[#F59E56]">
              <Flame className="h-4 w-4 fill-current" />
            </span>
            <p className="mt-2.5 text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">
              {t.profile.statStreak}
            </p>
            <p className="mt-0.5 font-mono text-[18px] font-extrabold text-[#C2540A] dark:text-[#F59E56]">
              {user.streak} {t.common.daysUnit}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF8E6] text-[#2F7D12] dark:bg-[#1D2B1A] dark:text-[#9FE870]">
              <Sparkles className="h-4 w-4" />
            </span>
            <p className="mt-2.5 text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">
              {t.profile.statTotalXp}
            </p>
            <p className="mt-0.5 font-mono text-[18px] font-extrabold text-[#163300] dark:text-[#9FE870]">
              {user.xp} XP
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF4D6] text-[#D98A00] dark:bg-[#332A16] dark:text-[#F5C142]">
              <Coins className="h-4 w-4" />
            </span>
            <p className="mt-2.5 text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">
              {t.profile.statCoins}
            </p>
            <p className="mt-0.5 font-mono text-[18px] font-extrabold text-[#1C1F1D] dark:text-white">
              {user.coins}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-4 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFE8FA] text-[#6D28D9] dark:bg-[#282136] dark:text-[#C4A5F7]">
              <Trophy className="h-4 w-4" />
            </span>
            <p className="mt-2.5 text-[11.5px] font-bold text-[#757872] dark:text-[#969B9E]">
              {t.profile.statBadges}
            </p>
            <p className="mt-0.5 font-mono text-[18px] font-extrabold text-[#1C1F1D] dark:text-white">
              {unlockedCount}/{badges.length}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Analytics Section */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#1C1F1D] dark:text-white">
              {t.profile.analyticsTitle}
            </h2>
            <p className="text-[12.5px] font-semibold text-[#6C706A] dark:text-[#969B9E]">
              {t.profile.analyticsSubtitle}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DACB] bg-white px-2 py-1 dark:border-[#2E3235] dark:bg-[#1E2022]">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(month, -1))}
              aria-label={t.history.prevMonthAria}
              className="rounded-lg p-1 text-[#5C615D] hover:bg-[#F4EFE6] hover:text-[#1C1F1D] cursor-pointer dark:text-[#969B9E] dark:hover:bg-[#272A2D] dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[122px] text-center text-[13px] font-extrabold text-[#1C1F1D] dark:text-white">
              {formatLocalizedMonth(month, t)}
            </span>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(month, 1))}
              aria-label={t.history.nextMonthAria}
              className="rounded-lg p-1 text-[#5C615D] hover:bg-[#F4EFE6] hover:text-[#1C1F1D] cursor-pointer dark:text-[#969B9E] dark:hover:bg-[#272A2D] dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <AnalyticsCharts summary={summary} />
      </div>

      {/* 3. Achievements Shelf */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4.5 w-4.5 text-[#D98A00] dark:text-[#F5B841]" />
            <h2 className="text-[16px] font-extrabold text-[#1C1F1D] dark:text-white">
              {t.profile.badgesTitle}
            </h2>
          </div>
          <span className="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 font-mono text-[12px] font-extrabold text-[#5C615D] dark:bg-[#272A2D] dark:text-[#B4B9BC]">
            {t.profile.badgesUnlocked(unlockedCount, badges.length)}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {badges.map((badge) => {
            const bText = getLocalizedBadgeText(badge, t);
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  badge.unlocked
                    ? 'border-[#C4E8A8] bg-[#F1FAE9] text-[#163300] dark:border-[#324D24] dark:bg-[#1B2618] dark:text-[#D5F5B8]'
                    : 'border-[#EAE4D8] bg-[#F8F5EE] text-[#8A8F8A] dark:border-[#2A2D2F] dark:bg-[#16181A] dark:text-[#7A8084]'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    badge.unlocked
                      ? 'bg-[#2F7D12] text-white dark:bg-[#9FE870] dark:text-[#163300]'
                      : 'bg-[#E5DFD3] text-[#8A8F8A] dark:bg-[#26292B] dark:text-[#7A8084]'
                  }`}
                >
                  {badge.unlocked ? <Award className="h-4.5 w-4.5" /> : <Lock className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[14px] font-extrabold">{bText.title}</h3>
                    {badge.unlocked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                  <p className="mt-0.5 text-[12px] font-semibold leading-snug opacity-80">
                    {bText.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Settings, Language, Security & Backup JSON */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex items-center gap-2">
          <Settings2 className="h-4.5 w-4.5 text-[#5C615D] dark:text-[#9BA0A3]" />
          <h2 className="text-[16px] font-extrabold text-[#1C1F1D] dark:text-white">
            {t.profile.settingsTitle}
          </h2>
        </div>

        {/* Dedicated Language Setting Row */}
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#EAE4D8] bg-[#F8F5EE] p-3.5 sm:flex-row sm:items-center dark:border-[#2A2D2F] dark:bg-[#16181A]">
          <div className="flex items-start gap-2.5">
            <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#5C615D] dark:text-[#9BA0A3]" />
            <div>
              <p className="text-[13px] font-extrabold text-[#1C1F1D] dark:text-white">
                {t.profile.languageLabel}
              </p>
              <p className="text-[11.5px] font-semibold text-[#6C706A] dark:text-[#969B9E]">
                {t.profile.languageHint}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label={t.shell.languageAria}
            className="inline-flex shrink-0 rounded-xl border border-[#DFD8CA] bg-[#EAE4D8] p-1 text-[12px] font-extrabold dark:border-[#2C2F31] dark:bg-[#1E2022]"
          >
            {SUPPORTED_LANGUAGES.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                  lang === opt.code
                    ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#2A2E31] dark:text-white'
                    : 'text-[#666A64] hover:text-[#1C1F1D] dark:text-[#8E9396] dark:hover:text-white'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSettingsSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor="pref-name"
              className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
            >
              {t.profile.displayNameLabel}
            </label>
            <input
              id="pref-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3 py-2 text-[13.5px] font-bold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="pref-budget"
              className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
            >
              {t.profile.dailyBudgetLabel}
            </label>
            <input
              id="pref-budget"
              type="number"
              required
              min={1000}
              max={1000000000000}
              step={1}
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3 py-2 font-mono text-[13.5px] font-extrabold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
            />
          </div>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full rounded-xl border border-[#78C946] border-b-[3px] bg-[#9FE870] px-4 py-2 text-[13px] font-extrabold text-[#163300] hover:bg-[#AEF082] disabled:opacity-50 cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </form>

        <p className="mt-2.5 text-[12px] font-semibold text-[#6C706A] dark:text-[#969B9E]">
          {t.profile.activeTargetPrefix}{' '}
          <strong className="font-mono text-[#1C1F1D] dark:text-[#9FE870]">
            {formatRupiah(user.dailyBudget)}
            {t.common.perDay}
          </strong>
          . {t.profile.activeTargetSuffix}
        </p>

        {/* Backup JSON & Reset Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE0] pt-4 dark:border-[#2A2D2F]">
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'demo' && (
              <>
                <button
                  type="button"
                  onClick={onExportJson}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3.5 py-2 text-[12px] font-extrabold text-[#1C1F1D] hover:bg-[#EFEAE0] transition-colors cursor-pointer dark:border-[#323639] dark:bg-[#151718] dark:text-[#ECEFEE] dark:hover:bg-[#25282B]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t.profile.exportJson}</span>
                </button>

                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const text = await file.text();
                      onImportJson(text);
                    }
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] px-3.5 py-2 text-[12px] font-extrabold text-[#1C1F1D] hover:bg-[#EFEAE0] transition-colors cursor-pointer dark:border-[#323639] dark:bg-[#151718] dark:text-[#ECEFEE] dark:hover:bg-[#25282B]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{t.profile.importJson}</span>
                </button>
              </>
            )}

            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#6C706A] dark:text-[#969B9E]">
              <Shield className="h-3.5 w-3.5 text-[#2F7D12] dark:text-[#9FE870]" />
              <span>{mode === 'cloud' ? t.profile.cloudEncrypted : t.profile.localBrowserData}</span>
            </span>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[#F5C2C2] bg-[#FEF2F2] px-3.5 py-2 text-[12px] font-extrabold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer dark:border-[#4D2424] dark:bg-[#2A1717] dark:text-[#F87171] dark:hover:bg-[#381E1E]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.profile.resetAllBtn}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-extrabold text-[#DC2626] dark:text-[#F87171]">
                {t.profile.confirmResetLabel}
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  await onResetAll();
                  setConfirmReset(false);
                }}
                className="btn-tactile rounded-xl bg-[#DC2626] px-3 py-1.5 text-[12px] font-extrabold text-white hover:bg-[#B91C1C] cursor-pointer"
              >
                {t.profile.confirmResetYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-[#DCD4C6] px-3 py-1.5 text-[12px] font-bold text-[#5C615D] hover:bg-[#EFEAE0] cursor-pointer dark:border-[#323639] dark:text-[#A4A9AC] dark:hover:bg-[#25282B]"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
