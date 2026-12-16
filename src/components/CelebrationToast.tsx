import { AlertTriangle, CheckCircle2, Flame, X } from 'lucide-react';
import type { ToastNotice } from '../types/app';

interface CelebrationToastProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

export default function CelebrationToast({ toast, onDismiss }: CelebrationToastProps) {
  if (!toast) return null;

  const toneClasses = {
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    amber: 'border-amber-200 bg-amber-50 text-amber-950',
    rose: 'border-rose-200 bg-rose-50 text-rose-900',
    neutral: 'border-neutral-200 bg-white text-neutral-900',
  }[toast.tone];

  const Icon =
    toast.tone === 'amber'
      ? Flame
      : toast.tone === 'rose'
        ? AlertTriangle
        : CheckCircle2;

  const iconColor =
    toast.tone === 'amber'
      ? 'text-amber-500 fill-amber-500'
      : toast.tone === 'rose'
        ? 'text-rose-500'
        : 'text-emerald-600';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4 sm:justify-end sm:px-6">
      <div
        role="status"
        className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${toneClasses}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold leading-snug">{toast.title}</p>
          {toast.detail && (
            <p className="mt-0.5 text-[12px] opacity-80">{toast.detail}</p>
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
