import { useState } from 'react';
import {
  Check,
  Coins,
  Flame,
  Gift,
  Heart,
  PiggyBank,
  Plus,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { MAX_HEARTS, MAX_STREAK_FREEZES, SHOP_PRICES } from '../../lib/gamification.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import { formatQuickAmountChip, getLocalizedQuestText } from '../i18n';
import type { BootstrapData } from '../types/app';

const QUICK_DEPOSITS = [20000, 50000, 100000];
const QUEST_ICONS = [Flame, ShieldCheck, Sparkles];

interface QuestsTabProps {
  data: BootstrapData;
  busy?: boolean;
  onClaimQuest: (questId: string) => Promise<void> | void;
  onBuyShopItem: (itemId: 'streak-freeze' | 'heart-refill') => Promise<void> | void;
  onCreateGoal: (payload: { title: string; targetAmount: number }) => Promise<void> | void;
  onDepositGoal: (goalId: string, amount: number) => Promise<void> | void;
  onDeleteGoal: (goalId: string) => Promise<void> | void;
}

export default function QuestsTab({
  data,
  busy = false,
  onClaimQuest,
  onBuyShopItem,
  onCreateGoal,
  onDepositGoal,
  onDeleteGoal,
}: QuestsTabProps) {
  const { lang, t } = useLanguage();
  const { user, quests, goals } = data;

  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [activeDepositGoalId, setActiveDepositGoalId] = useState<string | null>(null);
  const [customDeposit, setCustomDeposit] = useState('');

  const handleCreateGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(goalTarget.trim());
    if (
      !goalTitle.trim() ||
      !Number.isInteger(targetNum) ||
      targetNum < 1000 ||
      targetNum > 1_000_000_000_000
    )
      return;
    await onCreateGoal({ title: goalTitle.trim(), targetAmount: targetNum });
    setGoalTitle('');
    setGoalTarget('');
    setShowNewGoal(false);
  };

  const handleCustomDepositSubmit = async (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const amt = Number(customDeposit.trim());
    if (!Number.isInteger(amt) || amt < 1000 || amt > 1_000_000_000_000) return;
    await onDepositGoal(goalId, amt);
    setCustomDeposit('');
    setActiveDepositGoalId(null);
  };

  const canBuyFreeze =
    user.coins >= SHOP_PRICES.streakFreeze && user.streakFreezes < MAX_STREAK_FREEZES;
  const canBuyHeart = user.coins >= SHOP_PRICES.heartRefill && user.hearts < MAX_HEARTS;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[13px] font-bold text-[#5C615D] dark:text-[#9BA0A3]">
            {t.quests.eyebrow}
          </p>
          <h1 className="mt-0.5 text-[24px] font-extrabold tracking-[-0.025em] text-[#1C1F1D] sm:text-[28px] dark:text-white">
            {t.quests.title}
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2DACB] border-b-2 bg-white px-3.5 py-1.5 text-[13px] font-extrabold text-[#1C1F1D] dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-white">
          <Coins className="h-4 w-4 text-[#D98A00] dark:text-[#F5B841]" />
          <span className="font-mono">{t.quests.coinsBadge(user.coins)}</span>
        </div>
      </div>

      {/* Section 1: 3 Daily Quests */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-[#D98A00] dark:text-[#F5B841]" />
            <h2 className="text-[16px] font-extrabold text-[#1C1F1D] dark:text-white">
              {t.quests.dailySectionTitle}
            </h2>
          </div>
          <span className="rounded-full bg-[#F4EFE6] px-2.5 py-0.5 font-mono text-[12px] font-extrabold text-[#5C615D] dark:bg-[#272A2D] dark:text-[#B4B9BC]">
            {t.quests.completedRatio(quests.filter((q) => q.claimed).length, quests.length)}
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {quests.map((quest, idx) => {
            const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
            const QIcon = QUEST_ICONS[idx % QUEST_ICONS.length];
            const qText = getLocalizedQuestText(quest, t);
            return (
              <div
                key={quest.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  quest.claimed
                    ? 'border-[#C4E8A8] bg-[#F1FAE9] dark:border-[#324D24] dark:bg-[#1B2618]'
                    : quest.completed
                      ? 'border-[#F3D79B] bg-[#FEF9EC] dark:border-[#4D3D1C] dark:bg-[#262117]'
                      : 'border-[#EAE4D8] bg-[#F8F5EE] dark:border-[#2A2D2F] dark:bg-[#16181A]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        quest.claimed
                          ? 'bg-[#2F7D12] text-white dark:bg-[#9FE870] dark:text-[#163300]'
                          : quest.completed
                            ? 'bg-[#FEF0C7] text-[#B56400] dark:bg-[#3A2E14] dark:text-[#F5B841]'
                            : 'bg-[#ECE6DA] text-[#5C615D] dark:bg-[#25282B] dark:text-[#9BA0A3]'
                      }`}
                    >
                      {quest.claimed ? (
                        <Check className="h-4.5 w-4.5 stroke-[3]" />
                      ) : (
                        <QIcon className="h-4.5 w-4.5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14.5px] font-extrabold text-[#1C1F1D] dark:text-white">
                          {qText.title}
                        </h3>
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#6C706A] ring-1 ring-[#E5DED2] dark:bg-[#1E2022] dark:text-[#B4B9BC] dark:ring-[#323639]">
                          +{quest.rewardXp} XP · +{quest.rewardCoins} {t.common.coinsUnit}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] font-semibold text-[#5C615D] dark:text-[#969B9E]">
                        {qText.description}
                      </p>

                      <div className="mt-3 flex items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#2A2D2F]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              quest.claimed
                                ? 'bg-[#2F7D12] dark:bg-[#9FE870]'
                                : quest.completed
                                  ? 'bg-[#EA8C00]'
                                  : 'bg-[#B8B0A0] dark:bg-[#4A4F52]'
                            }`}
                            style={{ width: `${Math.max(pct, quest.progress > 0 ? 10 : 4)}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11.5px] font-extrabold text-[#5C615D] dark:text-[#9BA0A3]">
                          {quest.progress}/{quest.target}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {quest.claimed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F7D12] px-3.5 py-2 text-[12.5px] font-extrabold text-white dark:bg-[#9FE870] dark:text-[#163300]">
                        <Check className="h-4 w-4 stroke-[3]" />
                        <span>{t.shell.done}</span>
                      </span>
                    ) : quest.completed ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onClaimQuest(quest.id)}
                        className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[#B86800] border-b-[3px] bg-[#EA8C00] px-4 py-2 text-[13px] font-extrabold text-white hover:bg-[#F59E0B] disabled:opacity-50 cursor-pointer"
                      >
                        <Gift className="h-4 w-4" />
                        <span>{t.quests.claimReward}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center rounded-xl border border-[#DFD8CA] bg-white px-3.5 py-2 text-[12px] font-bold text-[#757872] dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-[#8E9396]">
                        {t.quests.inProgress}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Savings Goals */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PiggyBank className="h-4.5 w-4.5 text-[#2F7D12] dark:text-[#9FE870]" />
            <h2 className="text-[16px] font-extrabold text-[#1C1F1D] dark:text-white">
              {t.quests.goalsTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowNewGoal((v) => !v)}
            className="btn-tactile inline-flex items-center gap-1 rounded-xl border border-[#DFD8CA] border-b-2 bg-[#F8F5EE] px-3 py-1.5 text-[12px] font-extrabold text-[#1C1F1D] hover:bg-[#EFEAE0] transition-colors cursor-pointer dark:border-[#323639] dark:bg-[#25282B] dark:text-white dark:hover:bg-[#2F3336]"
          >
            {showNewGoal ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 stroke-[2.6]" />}
            <span>{showNewGoal ? t.quests.closeForm : t.quests.newGoal}</span>
          </button>
        </div>

        {showNewGoal && (
          <form
            onSubmit={handleCreateGoalSubmit}
            className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5DED2] bg-[#F8F5EE] p-4 sm:grid-cols-12 dark:border-[#2C2F31] dark:bg-[#16181A]"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder={t.quests.goalNamePlaceholder}
              className="rounded-xl border border-[#DCD4C6] bg-white px-3 py-2 text-[13px] font-semibold text-[#1C1F1D] placeholder:text-[#8A8F8A] focus:border-[#163300] focus:outline-none sm:col-span-6 dark:border-[#323639] dark:bg-[#1E2022] dark:text-white dark:focus:border-[#9FE870]"
            />
            <input
              type="number"
              required
              min={1000}
              max={1000000000000}
              step={1}
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder={t.quests.goalTargetPlaceholder}
              className="rounded-xl border border-[#DCD4C6] bg-white px-3 py-2 font-mono text-[13px] font-bold text-[#1C1F1D] placeholder:text-[#8A8F8A] focus:border-[#163300] focus:outline-none sm:col-span-3 dark:border-[#323639] dark:bg-[#1E2022] dark:text-white dark:focus:border-[#9FE870]"
            />
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile rounded-xl border border-[#78C946] border-b-[3px] bg-[#9FE870] px-4 py-2 text-[13px] font-extrabold text-[#163300] hover:bg-[#AEF082] disabled:opacity-50 cursor-pointer sm:col-span-3"
            >
              {t.quests.createGoalBtn}
            </button>
          </form>
        )}

        {goals.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-[#DCD4C6] py-8 text-center text-[13px] font-bold text-[#757872] dark:border-[#323639] dark:text-[#8E9396]">
            {t.quests.emptyGoals}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {goals.map((goal) => {
              const isOpen = activeDepositGoalId === goal.id;
              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-[#EAE4D8] bg-[#F8F5EE] p-4 dark:border-[#2A2D2F] dark:bg-[#16181A]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-extrabold text-[#1C1F1D] dark:text-white">
                          {goal.title}
                        </h3>
                        {goal.completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#2F7D12] px-2.5 py-0.5 text-[11px] font-extrabold text-white dark:bg-[#9FE870] dark:text-[#163300]">
                            <Check className="h-3 w-3 stroke-[3]" />
                            {t.quests.achievedBadge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[13px] font-extrabold text-[#2F7D12] dark:text-[#9FE870]">
                        {formatRupiah(goal.currentAmount)}{' '}
                        <span className="font-semibold text-[#757872] dark:text-[#969B9E]">
                          / {formatRupiah(goal.targetAmount)} ({goal.progressPercent}%)
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveDepositGoalId(isOpen ? null : goal.id)}
                        className="btn-tactile rounded-xl border border-[#DCD4C6] border-b-2 bg-white px-3 py-1 text-[12px] font-extrabold text-[#163300] hover:bg-[#EEF8E6] transition-colors cursor-pointer dark:border-[#323639] dark:bg-[#1E2022] dark:text-[#9FE870] dark:hover:bg-[#24331C]"
                      >
                        {t.shell.setAside}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(goal.id)}
                        aria-label={t.quests.deleteGoalAria(goal.title)}
                        className="rounded-xl p-1.5 text-[#8A8F8A] hover:bg-[#FDE8E8] hover:text-[#DC2626] transition-colors cursor-pointer dark:hover:bg-[#331B1B] dark:hover:text-[#F87171]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E5DFD3] dark:bg-[#2A2D2F]">
                    <div
                      className="h-full rounded-full bg-[#2F7D12] transition-all duration-500 dark:bg-[#9FE870]"
                      style={{ width: `${Math.max(3, goal.progressPercent)}%` }}
                    />
                  </div>

                  {isOpen && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#E5DED2] pt-3 dark:border-[#2A2D2F]">
                      {QUICK_DEPOSITS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await onDepositGoal(goal.id, amt);
                            setActiveDepositGoalId(null);
                          }}
                          className="btn-tactile rounded-xl border border-[#DCD4C6] bg-white px-3 py-1 font-mono text-[12px] font-extrabold text-[#1C1F1D] hover:border-[#2F7D12] hover:text-[#2F7D12] transition-colors cursor-pointer dark:border-[#323639] dark:bg-[#1E2022] dark:text-[#ECEFEE] dark:hover:border-[#9FE870] dark:hover:text-[#9FE870]"
                        >
                          {formatQuickAmountChip(amt, lang)}
                        </button>
                      ))}
                      <form
                        onSubmit={(e) => handleCustomDepositSubmit(e, goal.id)}
                        className="flex min-w-[160px] flex-1 items-center gap-1.5"
                      >
                        <input
                          type="number"
                          min={1000}
                          max={1000000000000}
                          step={1}
                          value={customDeposit}
                          onChange={(e) => setCustomDeposit(e.target.value)}
                          placeholder={t.quests.customDepositPlaceholder}
                          className="w-full rounded-xl border border-[#DCD4C6] bg-white px-3 py-1 font-mono text-[12px] font-bold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#323639] dark:bg-[#1E2022] dark:text-white dark:focus:border-[#9FE870]"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="btn-tactile rounded-xl border border-[#78C946] border-b-2 bg-[#9FE870] px-3.5 py-1.5 text-[12px] font-extrabold text-[#163300] hover:bg-[#AEF082] cursor-pointer"
                        >
                          {t.quests.depositBtn}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Coin Shop */}
      <section className="rounded-2xl border border-[#E5DED2] border-b-[3px] border-b-[#D8CFC0] bg-white p-5 sm:p-6 dark:border-[#2C2F31] dark:border-b-[#222526] dark:bg-[#1E2022]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="h-4.5 w-4.5 text-[#D98A00] dark:text-[#F5B841]" />
            <h2 className="text-[16px] font-extrabold text-[#1C1F1D] dark:text-white">
              {t.quests.shopTitle}
            </h2>
          </div>
          <span className="text-[12.5px] font-semibold text-[#757872] dark:text-[#969B9E]">
            {t.quests.shopSubtitle}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Streak Freeze */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAE4D8] bg-[#F8F5EE] p-4.5 dark:border-[#2A2D2F] dark:bg-[#16181A]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7] dark:bg-[#192A36] dark:text-[#60B8F5]">
                  <Snowflake className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11.5px] font-extrabold text-[#0369A1] ring-1 ring-[#E2DACB] dark:bg-[#1E2022] dark:text-[#60B8F5] dark:ring-[#323639]">
                  {t.quests.ownedLabel(user.streakFreezes, MAX_STREAK_FREEZES)}
                </span>
              </div>
              <h3 className="mt-3 text-[15px] font-extrabold text-[#1C1F1D] dark:text-white">
                {t.quests.freezeTitle}
              </h3>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed text-[#5C615D] dark:text-[#969B9E]">
                {t.quests.freezeDesc}
              </p>
            </div>

            <button
              type="button"
              disabled={busy || !canBuyFreeze}
              onClick={() => onBuyShopItem('streak-freeze')}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#0369A1] border-b-[3px] bg-[#0284C7] px-4 py-2.5 text-[13px] font-extrabold text-white hover:bg-[#0369A1] disabled:border-[#DCD4C6] disabled:bg-[#E7E1D6] disabled:text-[#8A8F8A] disabled:cursor-not-allowed cursor-pointer dark:disabled:border-[#2A2D2F] dark:disabled:bg-[#232628] dark:disabled:text-[#6E7376]"
            >
              <Coins className="h-4 w-4" />
              <span>
                {user.streakFreezes >= MAX_STREAK_FREEZES
                  ? t.quests.freezeFull(MAX_STREAK_FREEZES)
                  : t.quests.redeemCoins(SHOP_PRICES.streakFreeze)}
              </span>
            </button>
          </div>

          {/* Budget Heart Refill */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAE4D8] bg-[#F8F5EE] p-4.5 dark:border-[#2A2D2F] dark:bg-[#16181A]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDE8E8] text-[#DC2626] dark:bg-[#331B1B] dark:text-[#F87171]">
                  <Heart className="h-5 w-5 fill-[#E5484D] text-[#E5484D]" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11.5px] font-extrabold text-[#DC2626] ring-1 ring-[#E2DACB] dark:bg-[#1E2022] dark:text-[#F87171] dark:ring-[#323639]">
                  {t.quests.heartsLabel(user.hearts, MAX_HEARTS)}
                </span>
              </div>
              <h3 className="mt-3 text-[15px] font-extrabold text-[#1C1F1D] dark:text-white">
                {t.quests.heartTitle}
              </h3>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed text-[#5C615D] dark:text-[#969B9E]">
                {t.quests.heartDesc}
              </p>
            </div>

            <button
              type="button"
              disabled={busy || !canBuyHeart}
              onClick={() => onBuyShopItem('heart-refill')}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#B91C1C] border-b-[3px] bg-[#DC2626] px-4 py-2.5 text-[13px] font-extrabold text-white hover:bg-[#B91C1C] disabled:border-[#DCD4C6] disabled:bg-[#E7E1D6] disabled:text-[#8A8F8A] disabled:cursor-not-allowed cursor-pointer dark:disabled:border-[#2A2D2F] dark:disabled:bg-[#232628] dark:disabled:text-[#6E7376]"
            >
              <Coins className="h-4 w-4" />
              <span>
                {user.hearts >= MAX_HEARTS
                  ? t.quests.heartsFull(MAX_HEARTS)
                  : t.quests.redeemCoins(SHOP_PRICES.heartRefill)}
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
