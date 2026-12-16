import { ArrowLeft, BarChart3, ReceiptText, Target } from 'lucide-react';
import { formatRupiah } from '../../lib/finance.mjs';
import type { BootstrapData, NavTab } from '../types/app';

interface TabPreviewPlaceholderProps {
  tab: Exclude<NavTab, 'home'>;
  data: BootstrapData;
  onBackHome: () => void;
}

export default function TabPreviewPlaceholder({
  tab,
  data,
  onBackHome,
}: TabPreviewPlaceholderProps) {
  const config = {
    quests: {
      icon: Target,
      title: 'Misi Harian, Celengan & Toko Koin',
      badge: 'Hadir di PR #3 (Kamis)',
      summary: `${data.quests.filter((q) => q.completed).length} dari ${data.quests.length} misi hari ini selesai · ${data.goals.length} celengan target aktif · ${data.user.coins} koin siap ditukar.`,
    },
    history: {
      icon: ReceiptText,
      title: 'Riwayat Transaksi & Kelola Kategori',
      badge: 'Hadir di PR #3 (Kamis)',
      summary: `${data.transactions.length} transaksi tercatat bulan ini (${formatRupiah(data.summary.pemasukanBulanIni)} masuk, ${formatRupiah(data.summary.pengeluaranBulanIni)} keluar) · ${data.categories.length} kategori.`,
    },
    profile: {
      icon: BarChart3,
      title: 'Profil, Grafik Analitik & Akun Cloud D1',
      badge: 'Hadir di PR #4 (Jumat)',
      summary: `Lv.${data.user.levelInfo.level} ${data.user.levelInfo.title} · ${data.badges.filter((b) => b.unlocked).length}/${data.badges.length} badge terbuka · Grafik Bar & Doughnut akan tampil eksklusif di halaman ini.`,
    },
  }[tab];

  const Icon = config.icon;

  return (
    <div className="rounded-3xl border border-neutral-200/90 bg-white p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <Icon className="h-6 w-6" />
      </div>
      <span className="mt-4 inline-block rounded-full border border-neutral-200 bg-neutral-50 px-3 py-0.5 text-[11.5px] font-medium text-neutral-500">
        {config.badge}
      </span>
      <h1 className="mt-3 text-[20px] font-semibold tracking-[-0.02em] text-neutral-950">
        {config.title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-neutral-500">
        {config.summary}
      </p>

      <button
        type="button"
        onClick={onBackHome}
        className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-[12.5px] font-medium text-white hover:bg-neutral-800 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Kembali ke Beranda</span>
      </button>
    </div>
  );
}
