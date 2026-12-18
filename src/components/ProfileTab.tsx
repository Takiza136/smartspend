import { useRef, useState } from 'react';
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
  'border-emerald-300 bg-emerald-50 text-emerald-800',
  'border-amber-300 bg-amber-50 text-amber-900',
  'border-sky-300 bg-sky-50 text-sky-900',
  'border-violet-300 bg-violet-50 text-violet-900',
  'border-pink-300 bg-pink-50 text-pink-900',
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

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericBudget = Math.round(Number(budgetInput.replace(/[^\d]/g, '')));
    if (nameInput.trim().length < 2 || numericBudget < 1000) return;
    await onSaveSettings({ name: nameInput.trim(), dailyBudget: numericBudget });
  };

  return (
    <div className="space-y-6">
      {/* 1. Vibrant Duolingo-style Hero Profile Card */}
      <section className="overflow-hidden rounded-3xl border-2 border-b-[5px] border-violet-700 bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 p-5 text-white sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 p-1.5 backdrop-blur-xs ring-2 ring-white/25">
              <SmartSpendMascot mood="excited" className="h-14 w-14" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-[21px] font-bold tracking-[-0.02em]">
                  {user.name}
                </h1>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                  Lv.{user.levelInfo.level} · {user.levelInfo.title}
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-white/80">
                {mode === 'cloud' ? user.email : 'Mode Demo Lokal · Belum tersinkron ke Cloud'}
              </p>

              {/* XP Bar */}
              <div className="mt-3 flex items-center gap-2.5">
                <div className="h-2 w-40 overflow-hidden rounded-full bg-black/20">
                  <div
                    className="h-full rounded-full bg-amber-300 transition-all duration-500"
                    style={{ width: `${Math.max(8, user.levelInfo.progressPercent)}%` }}
                  />
                </div>
                <span className="font-mono text-[11.5px] font-semibold text-white/90">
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
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-2 border-white/30 bg-white/15 px-4 py-2 text-[12.5px] font-bold text-white hover:bg-white/25 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-neutral-200 bg-white px-4 py-2.5 text-[12.5px] font-bold text-violet-800 hover:bg-violet-50 cursor-pointer"
              >
                <Cloud className="h-4 w-4" />
                <span>Masuk / Daftar Cloud</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Mini Profile Stat Pills */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-white/75">Streak Aktif</p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[16px] font-bold">
              <Flame className="h-4 w-4 fill-amber-300 text-amber-300" />
              {user.streak} hari
            </p>
          </div>
          <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-white/75">Total XP</p>
            <p className="mt-0.5 font-mono text-[16px] font-bold">{user.xp} XP</p>
          </div>
          <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-white/75">Koin Hemat</p>
            <p className="mt-0.5 font-mono text-[16px] font-bold">{user.coins} 🪙</p>
          </div>
          <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 backdrop-blur-xs">
            <p className="text-[11px] font-medium text-white/75">Pencapaian</p>
            <p className="mt-0.5 font-mono text-[16px] font-bold">
              {unlockedCount}/{badges.length} 🏆
            </p>
          </div>
        </div>
      </section>

      {/* 2. Analytics Section (Bar & Doughnut Charts — kept strictly in Profile!) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold text-neutral-950">Statistik & Grafik</h2>
            <p className="text-[12px] text-neutral-500">
              Analisis arus kas bulanan tanpa mengganggu ketenangan Beranda
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-neutral-200 bg-white px-2 py-1">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(month, -1))}
              aria-label="Bulan sebelumnya"
              className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[116px] text-center text-[12.5px] font-bold text-neutral-800">
              {formatMonthLabel(month)}
            </span>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonthKey(month, 1))}
              aria-label="Bulan berikutnya"
              className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <AnalyticsCharts summary={summary} />
      </div>

      {/* 3. Koleksi Badges / Achievements Shelf */}
      <section className="rounded-3xl border-2 border-b-4 border-amber-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Trophy className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-bold text-neutral-950">Koleksi Pencapaian</h2>
          </div>
          <span className="font-mono text-[12px] font-bold text-amber-700">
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
                  : 'border-neutral-200/80 bg-neutral-50/70 text-neutral-400'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  badge.unlocked ? 'bg-white/85 shadow-2xs' : 'bg-neutral-200/70 text-neutral-400'
                }`}
              >
                {badge.unlocked ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[13.5px] font-bold">{badge.title}</h3>
                  {badge.unlocked && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                </div>
                <p className="mt-0.5 text-[12px] leading-snug opacity-85">{badge.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Budget Settings, Security & Backup JSON */}
      <section className="rounded-3xl border-2 border-b-4 border-neutral-200/90 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
            <Settings2 className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-bold text-neutral-950">Pengaturan & Data</h2>
        </div>

        <form onSubmit={handleSettingsSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="pref-name" className="block text-[12px] font-semibold text-neutral-500">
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
              className="mt-1 w-full rounded-xl border-2 border-neutral-200 px-3 py-2 text-[13px] font-medium text-neutral-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="pref-budget" className="block text-[12px] font-semibold text-neutral-500">
              Batas Belanja Harian (Rp)
            </label>
            <input
              id="pref-budget"
              type="number"
              required
              min={1000}
              step={5000}
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-neutral-200 px-3 py-2 font-mono text-[13px] font-semibold text-neutral-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full rounded-xl border-b-[3px] border-emerald-800 bg-emerald-600 px-4 py-2.5 text-[12.5px] font-bold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>

        <p className="mt-2 text-[11.5px] text-neutral-400">
          Target aktif saat ini: <strong className="font-mono text-neutral-600">{formatRupiah(user.dailyBudget)}/hari</strong>.
          Jika pengeluaran harian melewati batas ini, 1 Budget Heart berkurang.
        </p>

        {/* Backup JSON & Reset Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'demo' && (
              <>
                <button
                  type="button"
                  onClick={onExportJson}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-neutral-200 bg-white px-3.5 py-2 text-[12px] font-bold text-neutral-700 hover:border-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-neutral-200 bg-white px-3.5 py-2 text-[12px] font-bold text-neutral-700 hover:border-neutral-400 hover:text-neutral-950 transition-colors cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import JSON</span>
                </button>
              </>
            )}

            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-neutral-400">
              <Shield className="h-3.5 w-3.5 text-emerald-600" />
              <span>{mode === 'cloud' ? 'Terenkripsi HTTPS · D1 APAC' : 'Data lokal di browsermu'}</span>
            </span>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-200 bg-rose-50 px-3.5 py-2 text-[12px] font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Semua Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-rose-700">Yakin reset?</span>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  await onResetAll();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-rose-600 px-3 py-1.5 text-[12px] font-bold text-white hover:bg-rose-500 cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-neutral-200 px-3 py-1.5 text-[12px] font-semibold text-neutral-600 hover:bg-neutral-100 cursor-pointer"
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
