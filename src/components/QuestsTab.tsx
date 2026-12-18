import { useState } from 'react';
import {
  Check,
  Coins,
  Gift,
  Heart,
  PiggyBank,
  Plus,
  Snowflake,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import { MAX_HEARTS, MAX_STREAK_FREEZES, SHOP_PRICES } from '../../lib/gamification.mjs';
import type { BootstrapData } from '../types/app';

const QUICK_DEPOSITS = [20000, 50000, 100000];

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
    const targetNum = Number(goalTarget.replace(/[^\d]/g, ''));
    if (!goalTitle.trim() || targetNum < 1000) return;
    await onCreateGoal({ title: goalTitle.trim(), targetAmount: targetNum });
    setGoalTitle('');
    setGoalTarget('');
    setShowNewGoal(false);
  };

  const handleCustomDepositSubmit = async (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const amt = Number(customDeposit.replace(/[^\d]/g, ''));
    if (amt < 1000) return;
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
          <p className="text-[12.5px] font-medium text-neutral-400">Kebiasaan & Target</p>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-[-0.025em] text-neutral-950 sm:text-[25px]">
            Misi & Celengan
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[12.5px] font-semibold text-amber-800">
          <Coins className="h-3.5 w-3.5 text-amber-500" />
          <span className="font-mono">{user.coins} Koin</span>
        </div>
      </div>

      {/* Section 1: 3 Daily Quests */}
      <section className="rounded-3xl border-2 border-b-4 border-amber-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-amber-500" />
            <h2 className="text-[15px] font-semibold text-neutral-950">Misi Harian</h2>
          </div>
          <span className="text-[12px] font-medium text-neutral-400">
            {quests.filter((q) => q.claimed).length}/{quests.length} diklaim
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {quests.map((quest) => {
            const pct = Math.min(100, Math.round((quest.progress / quest.target) * 100));
            return (
              <div
                key={quest.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  quest.claimed
                    ? 'border-emerald-200/80 bg-emerald-50/40'
                    : quest.completed
                      ? 'border-amber-200 bg-amber-50/35'
                      : 'border-neutral-200/80 bg-neutral-50/50'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-neutral-950">
                        {quest.title}
                      </h3>
                      <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200/80">
                        +{quest.rewardXp} XP · +{quest.rewardCoins} Koin
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] text-neutral-500">{quest.description}</p>

                    <div className="mt-2.5 flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200/80">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            quest.completed ? 'bg-emerald-500' : 'bg-neutral-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-neutral-500">
                        {quest.progress}/{quest.target}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {quest.claimed ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-emerald-700">
                        <Check className="h-4 w-4" />
                        <span>Terklaim</span>
                      </span>
                    ) : quest.completed ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onClaimQuest(quest.id)}
                        className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-b-[3px] border-amber-600 bg-amber-500 px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                      >
                        <Gift className="h-4 w-4" />
                        <span>Klaim Hadiah</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-[12px] font-medium text-neutral-400">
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
      <section className="rounded-3xl border-2 border-b-4 border-emerald-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PiggyBank className="h-4.5 w-4.5 text-emerald-600" />
            <h2 className="text-[15px] font-semibold text-neutral-950">Celengan Target</h2>
          </div>

          <button
            type="button"
            onClick={() => setShowNewGoal((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1 text-[12px] font-medium text-neutral-700 hover:border-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer"
          >
            {showNewGoal ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showNewGoal ? 'Tutup' : 'Target Baru'}</span>
          </button>
        </div>

        {/* Inline Add Goal Form */}
        {showNewGoal && (
          <form
            onSubmit={handleCreateGoalSubmit}
            className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-neutral-200 bg-neutral-50/80 p-4 sm:grid-cols-12"
          >
            <input
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Nama target (mis. Laptop baru, Dana darurat)"
              className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-[13px] text-neutral-900 focus:border-emerald-600 focus:outline-none sm:col-span-6"
            />
            <input
              type="number"
              required
              min={1000}
              step={1000}
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder="Target (Rp)"
              className="rounded-xl border border-neutral-200 bg-white px-3 py-2 font-mono text-[13px] text-neutral-900 focus:border-emerald-600 focus:outline-none sm:col-span-3"
            />
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile rounded-xl border-b-[2px] border-emerald-800 bg-emerald-600 px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer sm:col-span-3"
            >
              Buat Target
            </button>
          </form>
        )}

        {goals.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-neutral-200 py-8 text-center text-[13px] text-neutral-400">
            Belum ada celengan target. Klik &ldquo;Target Baru&rdquo; untuk mulai menabung rutin!
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {goals.map((goal) => {
              const isOpen = activeDepositGoalId === goal.id;
              return (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-neutral-200/80 bg-neutral-50/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14px] font-semibold text-neutral-950">
                          {goal.title}
                        </h3>
                        {goal.completed && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            <Check className="h-3 w-3" />
                            Tercapai
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[12.5px] text-neutral-600">
                        {formatRupiah(goal.currentAmount)}{' '}
                        <span className="text-neutral-400">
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
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                      >
                        + Sisihkan
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(goal.id)}
                        aria-label={`Hapus ${goal.title}`}
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-200/70 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-200/80">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${goal.progressPercent}%` }}
                    />
                  </div>

                  {isOpen && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-neutral-200/70 pt-3">
                      {QUICK_DEPOSITS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await onDepositGoal(goal.id, amt);
                            setActiveDepositGoalId(null);
                          }}
                          className="rounded-full border border-neutral-200 bg-white px-3 py-1 font-mono text-[11.5px] font-medium text-neutral-700 hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer"
                        >
                          +{amt / 1000}rb
                        </button>
                      ))}
                      <form
                        onSubmit={(e) => handleCustomDepositSubmit(e, goal.id)}
                        className="flex flex-1 items-center gap-1.5 min-w-[160px]"
                      >
                        <input
                          type="number"
                          min={1000}
                          step={1000}
                          value={customDeposit}
                          onChange={(e) => setCustomDeposit(e.target.value)}
                          placeholder="Nominal lain..."
                          className="w-full rounded-full border border-neutral-200 bg-white px-3 py-1 font-mono text-[11.5px] text-neutral-900 focus:border-emerald-600 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-full bg-neutral-950 px-3 py-1 text-[11.5px] font-semibold text-white hover:bg-neutral-800 cursor-pointer"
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
      <section className="rounded-3xl border-2 border-b-4 border-sky-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="h-4.5 w-4.5 text-amber-500" />
            <h2 className="text-[15px] font-semibold text-neutral-950">Toko Koin Hemat</h2>
          </div>
          <span className="text-[12px] text-neutral-400">
            Tukar koin dari disiplin harianmu
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Streak Freeze */}
          <div className="flex flex-col justify-between rounded-2xl border border-sky-200/80 bg-sky-50/40 p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                  <Snowflake className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                  Dimiliki: {user.streakFreezes}/{MAX_STREAK_FREEZES}
                </span>
              </div>
              <h3 className="mt-3 text-[14.5px] font-semibold text-neutral-950">
                Streak Freeze
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-600">
                Melindungi streak harianmu secara otomatis jika suatu saat terlewat 1 hari tanpa catatan.
              </p>
            </div>

            <button
              type="button"
              disabled={busy || !canBuyFreeze}
              onClick={() => onBuyShopItem('streak-freeze')}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-b-[2px] border-sky-700 bg-sky-600 px-4 py-2.5 text-[12.5px] font-semibold text-white hover:bg-sky-500 disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed cursor-pointer"
            >
              <Coins className="h-3.5 w-3.5" />
              <span>
                {user.streakFreezes >= MAX_STREAK_FREEZES
                  ? 'Stok Penuh (2/2)'
                  : `Tukar ${SHOP_PRICES.streakFreeze} Koin`}
              </span>
            </button>
          </div>

          {/* Budget Heart Refill */}
          <div className="flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <Heart className="h-5 w-5 fill-rose-500" />
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                  Hati: {user.hearts}/{MAX_HEARTS}
                </span>
              </div>
              <h3 className="mt-3 text-[14.5px] font-semibold text-neutral-950">
                Pulihkan +1 Budget Heart
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-neutral-600">
                Isi kembali 1 nyawa anggaran yang berkurang saat sempat melewati batas belanja harian.
              </p>
            </div>

            <button
              type="button"
              disabled={busy || !canBuyHeart}
              onClick={() => onBuyShopItem('heart-refill')}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-b-[2px] border-rose-700 bg-rose-600 px-4 py-2.5 text-[12.5px] font-semibold text-white hover:bg-rose-500 disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed cursor-pointer"
            >
              <Coins className="h-3.5 w-3.5" />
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
