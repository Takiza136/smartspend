import { AlertTriangle, CheckCircle2, Flame, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { ToastNotice } from '../types/app';

interface CelebrationToastProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

export default function CelebrationToast({ toast, onDismiss }: CelebrationToastProps) {
  const { t } = useLanguage();
  if (!toast) return null;

  const toneClasses = {
    emerald:
      'border-[#C4E8A8] bg-[#F1FAE9] text-[#163300] dark:border-[#324D24] dark:bg-[#1B2618] dark:text-[#D5F5B8]',
    amber:
      'border-[#F3D79B] bg-[#FEF9EC] text-[#7A4400] dark:border-[#4D3D1C] dark:bg-[#262117] dark:text-[#FCE2A6]',
    rose:
      'border-[#F5C2C2] bg-[#FEF2F2] text-[#991B1B] dark:border-[#4D2424] dark:bg-[#2A1717] dark:text-[#FECACA]',
    neutral:
      'border-[#DFD8CA] bg-white text-[#1C1F1D] dark:border-[#2E3235] dark:bg-[#1E2022] dark:text-white',
  }[toast.tone];

  const Icon =
    toast.tone === 'amber'
      ? Flame
      : toast.tone === 'rose'
        ? AlertTriangle
        : CheckCircle2;

  const iconColor =
    toast.tone === 'amber'
      ? 'text-[#EA6A12] fill-[#EA6A12]'
      : toast.tone === 'rose'
        ? 'text-[#DC2626]'
        : 'text-[#2F7D12] dark:text-[#9FE870]';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-17 z-50 flex justify-center px-4 sm:justify-end sm:px-6">
      <div
        role="status"
        className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-b-[3px] px-4 py-3 shadow-lg ${toneClasses}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-extrabold leading-snug">{toast.title}</p>
          {toast.detail && (
            <p className="mt-0.5 text-[12px] font-semibold opacity-80">{toast.detail}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.common.closeNotice}
          className="rounded-lg p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
