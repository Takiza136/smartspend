import { AlertTriangle, CheckCircle2, Flame, X } from 'lucide-react';
import type { ToastNotice } from '../types/app';

interface CelebrationToastProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

export default function CelebrationToast({ toast, onDismiss }: CelebrationToastProps) {
  if (!toast) return null;

  const toneClasses = {
    emerald:
      'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-[#58CC02]/55 dark:bg-[#192F23] dark:text-[#E5FFD1]',
    amber:
      'border-amber-300 bg-amber-50 text-amber-950 dark:border-[#FF9600]/55 dark:bg-[#322616] dark:text-[#FFE3B3]',
    rose:
      'border-rose-300 bg-rose-50 text-rose-950 dark:border-[#FF4B4B]/55 dark:bg-[#361C24] dark:text-[#FFD1D1]',
    neutral:
      'border-[#CFE0D7] bg-white text-[#14232B] dark:border-[#2C4451] dark:bg-[#1B2C35] dark:text-white',
  }[toast.tone];

  const Icon =
    toast.tone === 'amber'
      ? Flame
      : toast.tone === 'rose'
        ? AlertTriangle
        : CheckCircle2;

  const iconColor =
    toast.tone === 'amber'
      ? 'text-[#FF9600] fill-[#FF9600]'
      : toast.tone === 'rose'
        ? 'text-[#FF4B4B]'
        : 'text-emerald-600 dark:text-[#7CE82B]';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-18 z-50 flex justify-center px-4 sm:justify-end sm:px-6">
      <div
        role="status"
        className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border-2 border-b-[4px] px-4 py-3 shadow-xl ${toneClasses}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-extrabold leading-snug">{toast.title}</p>
          {toast.detail && (
            <p className="mt-0.5 text-[12px] font-semibold opacity-85">{toast.detail}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="rounded-lg p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
