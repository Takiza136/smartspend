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
import type { BootstrapData } from '../types/app';

const QUICK_DEPOSITS = [20000, 50000, 100000];

const QUEST_THEMES = [
  {
    Icon: Flame,
    iconBg: 'bg-orange-100 text-orange-600 dark:bg-[#FF9600]/20 dark:text-[#FFB340]',
    bar: 'bg-gradient-to-r from-amber-400 to-orange-500',
  },
  {
    Icon: ShieldCheck,
    iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]',
    bar: 'bg-gradient-to-r from-[#58CC02] to-emerald-400',
  },
  {
    Icon: Sparkles,
    iconBg: 'bg-violet-100 text-violet-600 dark:bg-[#CE82FF]/20 dark:text-[#D99BFF]',
    bar: 'bg-gradient-to-r from-violet-500 to-fuchsia-400',
  },
];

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
  const { user, quests, goals } = data;

  const [showNewGoal, setShowNewGoal] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [activeDepositGoalId, setActiveDepositGoalId] = useState<string | null>(null);
  const [customDeposit, setCustomDeposit] = useState('');

  const handleCreateGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(goalTarget.trim());
    if (!goalTitle.trim() || !Number.isInteger(targetNum) || targetNum < 1000 || targetNum > 1_000_000_000_000) return;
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
          <p className="text-[13px] font-extrabold text-amber-600 dark:text-[#FFB340]">
            Kebiasaan & Target
          </p>
          <h1 className="mt-0.5 text-[24px] font-extrabold tracking-[-0.02em] text-[#14232B] sm:text-[28px] dark:text-white">
            Misi & Celengan
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[3px] border-amber-300 bg-amber-100 px-3.5 py-1.5 text-[13px] font-extrabold text-amber-900 dark:border-[#FFC800]/50 dark:bg-[#FFC800]/16 dark:text-[#FFD633]">
          <Coins className="h-4 w-4 text-amber-500 dark:text-[#FFC800]" />
          <span className="font-mono">{user.coins} Koin</span>
        </div>
      </div>

      {/* Section 1: 3 Daily Quests */}
      <section className="rounded-3xl border-2 border-b-[5px] border-amber-300/90 bg-white p-5 shadow-xs sm:p-6 dark:border-[#FF9600]/35 dark:bg-[#1B2C35]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-[#FFC800]/20 dark:text-[#FFD633]">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[16px] font-extrabold text-[#14232B] dark:text-white">
              Misi Harian
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[12px] font-extrabold text-amber-800 dark:bg-[#FF9600]/18 dark:text-[#FFB340]">
            {quests.filter((q) => q.claimed).length}/{quests.length} diklaim
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {quests.map((quest, idx) => {
            const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
            const theme = QUEST_THEMES[idx % QUEST_THEMES.length];
            const QIcon = theme.Icon;
            return (
              <div
                key={quest.id}
                className={`rounded-2xl border-2 p-4 transition-colors ${
                  quest.claimed
                    ? 'border-emerald-400 bg-emerald-50/90 dark:border-[#58CC02]/60 dark:bg-[#58CC02]/14'
                    : quest.completed
                      ? 'border-amber-400 bg-amber-50/85 dark:border-[#FF9600]/60 dark:bg-[#FF9600]/14'
                      : 'border-[#DCEAE2] bg-[#F5FAF7] dark:border-[#283E4A] dark:bg-[#142229]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                        quest.claimed
                          ? 'bg-emerald-500 text-white dark:bg-[#58CC02] dark:text-[#0B2304]'
                          : theme.iconBg
                      }`}
                    >
                      {quest.claimed ? (
                        <Check className="h-5 w-5 stroke-[3]" />
                      ) : (
                        <QIcon className="h-5 w-5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14.5px] font-extrabold text-[#14232B] dark:text-white">
                          {quest.title}
                        </h3>
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-amber-800 ring-1 ring-amber-200 dark:bg-[#1D2F38] dark:text-[#FFD633] dark:ring-[#FFC800]/30">
                          +{quest.rewardXp} XP · +{quest.rewardCoins} Koin
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
                        {quest.description}
                      </p>

                      <div className="mt-3 flex items-center gap-2.5">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#D9E7DF] dark:bg-[#223540]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              quest.completed ? 'bg-[#58CC02]' : theme.bar
                            }`}
                            style={{ width: `${Math.max(pct, quest.progress > 0 ? 10 : 4)}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11.5px] font-extrabold text-[#4A6875] dark:text-[#9CB3BF]">
                          {quest.progress}/{quest.target}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {quest.claimed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-emerald-400 bg-emerald-100 px-3.5 py-2 text-[12.5px] font-extrabold text-emerald-800 dark:border-[#58CC02]/60 dark:bg-[#58CC02]/20 dark:text-[#96F54D]">
                        <Check className="h-4 w-4 stroke-[3]" />
                        <span>Selesai</span>
                      </span>
                    ) : quest.completed ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onClaimQuest(quest.id)}
                        className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#CC7800] border-b-[4px] bg-[#FF9600] px-4 py-2 text-[13px] font-extrabold text-white hover:bg-[#FFA826] disabled:opacity-50 cursor-pointer"
                      >
                        <Gift className="h-4 w-4" />
                        <span>Klaim Hadiah</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center rounded-2xl border-2 border-[#D4E3DB] bg-white px-3.5 py-2 text-[12px] font-extrabold text-[#6E8A98] dark:border-[#2A404D] dark:bg-[#1B2C35] dark:text-[#7894A3]">
                        Berjalan
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Celengan Target (Savings Goals) */}
      <section className="rounded-3xl border-2 border-b-[5px] border-emerald-300/90 bg-white p-5 shadow-xs sm:p-6 dark:border-[#58CC02]/35 dark:bg-[#1B2C35]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]">
              <PiggyBank className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[16px] font-extrabold text-[#14232B] dark:text-white">
              Celengan Target
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowNewGoal((v) => !v)}
            className="btn-tactile inline-flex items-center gap-1 rounded-2xl border-2 border-b-[3px] border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-[12px] font-extrabold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer dark:border-[#58CC02]/45 dark:bg-[#58CC02]/15 dark:text-[#8EF442] dark:hover:bg-[#58CC02]/25"
          >
            {showNewGoal ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 stroke-[2.6]" />}
            <span>{showNewGoal ? 'Tutup' : 'Target Baru'}</span>
          </button>
        </div>

        {/* Inline Add Goal Form */}
        {showNewGoal && (
          <form
            onSubmit={handleCreateGoalSubmit}
            className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border-2 border-[#D4E3DB] bg-[#F1F7F4] p-4 sm:grid-cols-12 dark:border-[#2B4350] dark:bg-[#142229]"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Nama target (mis. Laptop baru, Dana darurat)"
              className="rounded-xl border-2 border-[#CFE0D7] bg-white px-3 py-2 text-[13px] font-semibold text-[#14232B] placeholder:text-[#7894A3] focus:border-emerald-500 focus:outline-none sm:col-span-6 dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-white dark:focus:border-[#58CC02]"
            />
            <input
              type="number"
              required
              min={1000}
              max={1000000000000}
              step={1}
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder="Target (Rp)"
              className="rounded-xl border-2 border-[#CFE0D7] bg-white px-3 py-2 font-mono text-[13px] font-bold text-[#14232B] placeholder:text-[#7894A3] focus:border-emerald-500 focus:outline-none sm:col-span-3 dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-white dark:focus:border-[#58CC02]"
            />
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile rounded-xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] px-4 py-2 text-[13px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] disabled:opacity-50 cursor-pointer sm:col-span-3"
            >
              Buat Target
            </button>
          </form>
        )}

        {goals.length === 0 ? (
          <p className="mt-4 rounded-2xl border-2 border-dashed border-[#CFE0D7] py-8 text-center text-[13px] font-bold text-[#6E8A98] dark:border-[#2B4350] dark:text-[#7894A3]">
            Belum ada celengan target. Klik &ldquo;Target Baru&rdquo; untuk mulai menabung rutin!
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {goals.map((goal) => {
              const isOpen = activeDepositGoalId === goal.id;
              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border-2 border-[#DCEAE2] bg-[#F5FAF7] p-4 dark:border-[#283E4A] dark:bg-[#142229]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-extrabold text-[#14232B] dark:text-white">
                          {goal.title}
                        </h3>
                        {goal.completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:bg-[#58CC02]/20 dark:text-[#7CE82B]">
                            <Check className="h-3 w-3 stroke-[3]" />
                            Tercapai
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[13px] font-extrabold text-emerald-700 dark:text-[#7CE82B]">
                        {formatRupiah(goal.currentAmount)}{' '}
                        <span className="font-semibold text-[#6E8A98] dark:text-[#8CA8B7]">
                          / {formatRupiah(goal.targetAmount)} ({goal.progressPercent}%)
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveDepositGoalId(isOpen ? null : goal.id)
                        }
                        className="btn-tactile rounded-xl border-2 border-emerald-300 border-b-[3px] bg-emerald-100 px-3 py-1 text-[12px] font-extrabold text-emerald-800 hover:bg-emerald-200 transition-colors cursor-pointer dark:border-[#58CC02]/50 dark:bg-[#58CC02]/20 dark:text-[#8EF442] dark:hover:bg-[#58CC02]/30"
                      >
                        + Sisihkan
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(goal.id)}
                        aria-label={`Hapus ${goal.title}`}
                        className="rounded-xl p-1.5 text-[#7894A3] hover:bg-rose-100 hover:text-rose-600 transition-colors cursor-pointer dark:hover:bg-[#FF4B4B]/20 dark:hover:text-[#FF7878]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#D9E7DF] dark:bg-[#223540]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#58CC02] to-teal-400 transition-all duration-500"
                      style={{ width: `${Math.max(3, goal.progressPercent)}%` }}
                    />
                  </div>

                  {isOpen && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t-2 border-[#E0ECE5] pt-3 dark:border-[#243843]">
                      {QUICK_DEPOSITS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await onDepositGoal(goal.id, amt);
                            setActiveDepositGoalId(null);
                          }}
                          className="btn-tactile rounded-xl border-2 border-[#CFE0D7] bg-white px-3 py-1 font-mono text-[12px] font-extrabold text-[#1D323D] hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-[#E8F1F5] dark:hover:border-[#58CC02] dark:hover:text-[#7CE82B]"
                        >
                          +{amt / 1000}rb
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
                          placeholder="Nominal lain..."
                          className="w-full rounded-xl border-2 border-[#CFE0D7] bg-white px-3 py-1 font-mono text-[12px] font-bold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-white dark:focus:border-[#58CC02]"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="btn-tactile rounded-xl border-b-2 border-[#46A302] bg-[#58CC02] px-3.5 py-1.5 text-[12px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] cursor-pointer"
                        >
                          Isi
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

      {/* Section 3: Toko Koin (Duolingo Shop — Streak Freeze & Heart Refill) */}
      <section className="rounded-3xl border-2 border-b-[5px] border-sky-300/90 bg-white p-5 shadow-xs sm:p-6 dark:border-[#1CB0F6]/35 dark:bg-[#1B2C35]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-[#FFC800]/20 dark:text-[#FFD633]">
              <Coins className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[16px] font-extrabold text-[#14232B] dark:text-white">
              Toko Koin Hemat
            </h2>
          </div>
          <span className="text-[12.5px] font-bold text-[#5E7B87] dark:text-[#8CA8B7]">
            Tukar koin dari disiplin harianmu
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Streak Freeze */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-4.5 dark:border-[#1CB0F6]/35 dark:bg-[#132936]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-[#1CB0F6]/20 dark:text-[#52C4FF]">
                  <Snowflake className="h-5.5 w-5.5" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11.5px] font-extrabold text-sky-700 ring-1 ring-sky-200 dark:bg-[#1B2C35] dark:text-[#52C4FF] dark:ring-[#1CB0F6]/40">
                  Dimiliki: {user.streakFreezes}/{MAX_STREAK_FREEZES}
                </span>
              </div>
              <h3 className="mt-3 text-[15.5px] font-extrabold text-[#14232B] dark:text-white">
                Streak Freeze
              </h3>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed text-[#44616E] dark:text-[#9CB3BF]">
                Melindungi streak harianmu secara otomatis jika suatu saat terlewat 1 hari tanpa catatan.
              </p>
            </div>

            <button
              type="button"
              disabled={busy || !canBuyFreeze}
              onClick={() => onBuyShopItem('streak-freeze')}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#1489C4] border-b-[4px] bg-[#1CB0F6] px-4 py-2.5 text-[13px] font-extrabold text-white hover:bg-[#38BDFA] disabled:border-[#CFDCD5] disabled:bg-[#DCE7E1] disabled:text-[#6E8A98] disabled:cursor-not-allowed cursor-pointer dark:disabled:border-[#243843] dark:disabled:bg-[#223540] dark:disabled:text-[#6E8A98]"
            >
              <Coins className="h-4 w-4" />
              <span>
                {user.streakFreezes >= MAX_STREAK_FREEZES
                  ? 'Stok Penuh (2/2)'
                  : `Tukar ${SHOP_PRICES.streakFreeze} Koin`}
              </span>
            </button>
          </div>

          {/* Budget Heart Refill */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-rose-200 bg-rose-50/80 p-4.5 dark:border-[#FF4B4B]/35 dark:bg-[#2E1B24]">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-[#FF4B4B]/20 dark:text-[#FF7878]">
                  <Heart className="h-5.5 w-5.5 fill-[#FF4B4B]" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11.5px] font-extrabold text-rose-700 ring-1 ring-rose-200 dark:bg-[#1B2C35] dark:text-[#FF7878] dark:ring-[#FF4B4B]/40">
                  Hati: {user.hearts}/{MAX_HEARTS}
                </span>
              </div>
              <h3 className="mt-3 text-[15.5px] font-extrabold text-[#14232B] dark:text-white">
                Pulihkan +1 Budget Heart
              </h3>
              <p className="mt-1 text-[12.5px] font-semibold leading-relaxed text-[#44616E] dark:text-[#9CB3BF]">
                Isi kembali 1 nyawa anggaran yang berkurang saat sempat melewati batas belanja harian.
              </p>
            </div>

            <button
              type="button"
              disabled={busy || !canBuyHeart}
              onClick={() => onBuyShopItem('heart-refill')}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#C72F2F] border-b-[4px] bg-[#FF4B4B] px-4 py-2.5 text-[13px] font-extrabold text-white hover:bg-[#FF6363] disabled:border-[#CFDCD5] disabled:bg-[#DCE7E1] disabled:text-[#6E8A98] disabled:cursor-not-allowed cursor-pointer dark:disabled:border-[#243843] dark:disabled:bg-[#223540] dark:disabled:text-[#6E8A98]"
            >
              <Coins className="h-4 w-4" />
              <span>
                {user.hearts >= MAX_HEARTS
                  ? 'Hati Sudah Penuh (5/5)'
                  : `Tukar ${SHOP_PRICES.heartRefill} Koin`}
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
