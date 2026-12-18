import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  Flame,
  Lock,
  LogOut,
  RotateCcw,
  Settings2,
  Shield,
  Trophy,
  Upload,
} from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import AnalyticsCharts from './AnalyticsCharts';
import { SmartSpendMascot } from './SmartSpendArt';
import type { BootstrapData, StorageMode } from '../types/app';

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  return `${MONTH_NAMES_ID[(m || 1) - 1]} ${y}`;
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1 + deltaMonths, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

const BADGE_STYLES = [
  'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-[#58CC02]/45 dark:bg-[#58CC02]/14 dark:text-[#A3F764]',
  'border-amber-300 bg-amber-50 text-amber-950 dark:border-[#FF9600]/45 dark:bg-[#FF9600]/14 dark:text-[#FFC266]',
  'border-sky-300 bg-sky-50 text-sky-950 dark:border-[#1CB0F6]/45 dark:bg-[#1CB0F6]/14 dark:text-[#7AD4FF]',
  'border-violet-300 bg-violet-50 text-violet-950 dark:border-[#CE82FF]/45 dark:bg-[#CE82FF]/14 dark:text-[#E5B8FF]',
  'border-pink-300 bg-pink-50 text-pink-950 dark:border-[#FF6B9D]/45 dark:bg-[#FF6B9D]/14 dark:text-[#FFA3C2]',
];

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
      {/* 1. Vibrant Duolingo-style Hero Profile Card */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-b-[5px] border-violet-700 bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 p-5 text-white shadow-sm sm:p-6 dark:border-[#CE82FF]/45 dark:border-b-[#3B1768] dark:from-[#4C1D95] dark:via-[#3730A3] dark:to-[#581C87] dark:shadow-[0_14px_34px_rgba(168,85,247,0.22)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#CE82FF]/20 blur-2xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-17 w-17 shrink-0 items-center justify-center rounded-2xl bg-white/15 p-1.5 ring-2 ring-white/25 backdrop-blur-xs">
              <SmartSpendMascot mood="excited" className="h-14 w-14" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-[22px] font-extrabold tracking-[-0.02em]">
                  {user.name}
                </h1>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11.5px] font-extrabold">
                  Lv.{user.levelInfo.level} · {user.levelInfo.title}
                </span>
              </div>
              <p className="mt-0.5 text-[13px] font-semibold text-white/80">
                {mode === 'cloud' ? user.email : 'Mode Demo Lokal · Belum tersinkron ke Cloud'}
              </p>

              {/* XP Bar */}
              <div className="mt-3 flex items-center gap-2.5">
                <div className="h-2.5 w-44 overflow-hidden rounded-full bg-black/25">
                  <div
                    className="h-full rounded-full bg-[#FFC800] transition-all duration-500"
                    style={{ width: `${Math.max(8, user.levelInfo.progressPercent)}%` }}
                  />
                </div>
                <span className="font-mono text-[12px] font-extrabold text-white/95">
                  {user.xp} XP total
                </span>
              </div>
            </div>
          </div>

          {/* Cloud Auth Action */}
          <div className="shrink-0">
            {mode === 'cloud' ? (
              <button
                type="button"
                disabled={busy}
                onClick={onLogout}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-2 border-white/30 bg-white/15 px-4 py-2 text-[13px] font-extrabold text-white hover:bg-white/25 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-2 border-violet-200 border-b-[4px] bg-white px-4 py-2.5 text-[13px] font-extrabold text-violet-900 hover:bg-violet-50 cursor-pointer dark:border-[#D9A600] dark:bg-[#FFC800] dark:text-[#231900] dark:hover:bg-[#FFD633]"
              >
                <Cloud className="h-4 w-4" />
                <span>Masuk / Daftar Cloud</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Mini Profile Stat Pills */}
        <div className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl bg-black/20 px-3.5 py-2.5 ring-1 ring-white/12 backdrop-blur-xs">
            <p className="text-[11px] font-bold text-white/75">Streak Aktif</p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[16px] font-extrabold">
              <Flame className="h-4 w-4 fill-[#FFC800] text-[#FFC800]" />
              {user.streak} hari
            </p>
          </div>
          <div className="rounded-2xl bg-black/20 px-3.5 py-2.5 ring-1 ring-white/12 backdrop-blur-xs">
            <p className="text-[11px] font-bold text-white/75">Total XP</p>
            <p className="mt-0.5 font-mono text-[16px] font-extrabold">{user.xp} XP</p>
          </div>
          <div className="rounded-2xl bg-black/20 px-3.5 py-2.5 ring-1 ring-white/12 backdrop-blur-xs">
            <p className="text-[11px] font-bold text-white/75">Koin Hemat</p>
            <p className="mt-0.5 font-mono text-[16px] font-extrabold">{user.coins} 🪙</p>
          </div>
          <div className="rounded-2xl bg-black/20 px-3.5 py-2.5 ring-1 ring-white/12 backdrop-blur-xs">
            <p className="text-[11px] font-bold text-white/75">Pencapaian</p>
            <p className="mt-0.5 font-mono text-[16px] font-extrabold">
              {unlockedCount}/{badges.length} 🏆
            </p>
          </div>
        </div>
      </section>

      {/* 2. Analytics Section (Bar & Doughnut Charts — kept strictly in Profile!) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#14232B] dark:text-white">
              Statistik & Grafik
            </h2>
            <p className="text-[12.5px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
              Analisis arus kas bulanan tanpa mengganggu ketenangan Beranda
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#CFE0D7] bg-white px-2 py-1 dark:border-[#2C4451] dark:bg-[#1B2C35]">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(month, -1))}
              aria-label="Bulan sebelumnya"
              className="rounded-xl p-1 text-[#526E7A] hover:bg-[#EAF2EE] hover:text-[#14232B] cursor-pointer dark:text-[#8CA8B7] dark:hover:bg-[#253A46] dark:hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[122px] text-center text-[13px] font-extrabold text-[#14232B] dark:text-white">
              {formatMonthLabel(month)}
            </span>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(month, 1))}
              aria-label="Bulan berikutnya"
              className="rounded-xl p-1 text-[#526E7A] hover:bg-[#EAF2EE] hover:text-[#14232B] cursor-pointer dark:text-[#8CA8B7] dark:hover:bg-[#253A46] dark:hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <AnalyticsCharts summary={summary} />
      </div>

      {/* 3. Koleksi Badges / Achievements Shelf */}
      <section className="rounded-3xl border-2 border-b-[5px] border-amber-300/90 bg-white p-5 shadow-xs sm:p-6 dark:border-[#FF9600]/35 dark:bg-[#1B2C35]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-[#FFC800]/20 dark:text-[#FFD633]">
              <Trophy className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[16px] font-extrabold text-[#14232B] dark:text-white">
              Koleksi Pencapaian
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[12px] font-extrabold text-amber-800 dark:bg-[#FFC800]/16 dark:text-[#FFD633]">
            {unlockedCount}/{badges.length} terbuka
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {badges.map((badge, idx) => (
            <div
              key={badge.id}
              className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 transition-all ${
                badge.unlocked
                  ? BADGE_STYLES[idx % BADGE_STYLES.length]
                  : 'border-[#DCEAE2] bg-[#F5FAF7] text-[#7894A3] dark:border-[#263C47] dark:bg-[#142229] dark:text-[#6E8A98]'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  badge.unlocked
                    ? 'bg-white/90 shadow-2xs dark:bg-[#131F24]/60'
                    : 'bg-[#DCE8E1] text-[#7894A3] dark:bg-[#223540] dark:text-[#6E8A98]'
                }`}
              >
                {badge.unlocked ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[14px] font-extrabold">{badge.title}</h3>
                  {badge.unlocked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </div>
                <p className="mt-0.5 text-[12px] font-semibold leading-snug opacity-85">
                  {badge.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Budget Settings, Security & Backup JSON */}
      <section className="rounded-3xl border-2 border-b-[5px] border-[#CFE0D7] bg-white p-5 shadow-xs sm:p-6 dark:border-[#2C4451] dark:bg-[#1B2C35]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F1EC] text-[#36525E] dark:bg-[#253B47] dark:text-[#A3BAC7]">
            <Settings2 className="h-4.5 w-4.5" />
          </span>
          <h2 className="text-[16px] font-extrabold text-[#14232B] dark:text-white">
            Pengaturan & Data
          </h2>
        </div>

        <form onSubmit={handleSettingsSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor="pref-name"
              className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
            >
              Nama Tampilan
            </label>
            <input
              id="pref-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3 py-2 text-[13.5px] font-bold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="pref-budget"
              className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
            >
              Batas Belanja Harian (Rp)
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
              className="mt-1 w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3 py-2 font-mono text-[13.5px] font-extrabold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
            />
          </div>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full rounded-xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] px-4 py-2 text-[13px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] disabled:opacity-50 cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>

        <p className="mt-2.5 text-[12px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
          Target aktif saat ini:{' '}
          <strong className="font-mono text-[#14232B] dark:text-[#7CE82B]">
            {formatRupiah(user.dailyBudget)}/hari
          </strong>
          . Jika pengeluaran harian melewati batas ini, 1 Budget Heart berkurang.
        </p>

        {/* Backup JSON & Reset Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#E3EFE8] pt-4 dark:border-[#253A46]">
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'demo' && (
              <>
                <button
                  type="button"
                  onClick={onExportJson}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3.5 py-2 text-[12px] font-extrabold text-[#273E47] hover:border-sky-400 hover:text-sky-700 transition-colors cursor-pointer dark:border-[#2C4451] dark:bg-[#142229] dark:text-[#D9E6ED] dark:hover:border-[#1CB0F6] dark:hover:text-[#52C4FF]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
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
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] px-3.5 py-2 text-[12px] font-extrabold text-[#273E47] hover:border-sky-400 hover:text-sky-700 transition-colors cursor-pointer dark:border-[#2C4451] dark:bg-[#142229] dark:text-[#D9E6ED] dark:hover:border-[#1CB0F6] dark:hover:text-[#52C4FF]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import JSON</span>
                </button>
              </>
            )}

            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#5E7B87] dark:text-[#8CA8B7]">
              <Shield className="h-3.5 w-3.5 text-emerald-600 dark:text-[#7CE82B]" />
              <span>{mode === 'cloud' ? 'Terenkripsi HTTPS · D1 APAC' : 'Data lokal di browsermu'}</span>
            </span>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-300 bg-rose-50 px-3.5 py-2 text-[12px] font-extrabold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer dark:border-[#FF4B4B]/45 dark:bg-[#FF4B4B]/14 dark:text-[#FF7878] dark:hover:bg-[#FF4B4B]/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Semua Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-extrabold text-rose-600 dark:text-[#FF7878]">
                Yakin reset?
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  await onResetAll();
                  setConfirmReset(false);
                }}
                className="btn-tactile rounded-xl border-b-2 border-[#B91C1C] bg-[#FF4B4B] px-3 py-1.5 text-[12px] font-extrabold text-white hover:bg-[#FF6363] cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border-2 border-[#CFE0D7] px-3 py-1.5 text-[12px] font-bold text-[#526E7A] hover:bg-[#EAF2EE] cursor-pointer dark:border-[#2C4451] dark:text-[#9CB3BF] dark:hover:bg-[#253A46]"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
