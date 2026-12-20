import { useEffect, useState } from 'react';
import { Cloud, Lock, Mail, User, X } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: (payload: { email: string; password: string }) => Promise<void>;
  onRegister: (payload: {
    name: string;
    email: string;
    password: string;
    dailyBudget: number;
  }) => Promise<void>;
  defaultDailyBudget: number;
}

export default function AuthModal({
  open,
  onClose,
  onLogin,
  onRegister,
  defaultDailyBudget,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (tab === 'login') {
        await onLogin({ email: email.trim(), password });
      } else {
        await onRegister({
          name: name.trim(),
          email: email.trim(),
          password,
          dailyBudget: defaultDailyBudget,
        });
      }
      setPassword('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke server Cloud D1. Pastikan Worker berjalan atau lanjutkan di Mode Demo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-[#DFD8CA] bg-white p-6 shadow-2xl dark:border-[#2E3235] dark:bg-[#1E2022]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F6D6] text-[#163300] dark:bg-[#23331A] dark:text-[#9FE870]">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="auth-modal-title"
                className="text-[17px] font-extrabold text-[#1C1F1D] dark:text-white"
              >
                Akun Cloud Cloudflare D1
              </h2>
              <p className="text-[12px] font-semibold text-[#6C706A] dark:text-[#969B9E]">
                Sinkron aman antar perangkat · Cookie HttpOnly
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-xl p-1.5 text-[#8A8F8A] hover:bg-[#EFEAE0] hover:text-[#1C1F1D] cursor-pointer dark:hover:bg-[#2A2D2F] dark:hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-xl border border-[#DFD8CA] bg-[#EAE4D8] p-1 text-[13.5px] font-extrabold dark:border-[#2C2F31] dark:bg-[#151718]">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`rounded-lg py-2 transition-colors cursor-pointer ${
              tab === 'login'
                ? 'bg-white text-[#1C1F1D] shadow-2xs dark:bg-[#26292B] dark:text-white'
                : 'text-[#666A64] dark:text-[#8E9396]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`rounded-lg py-2 transition-colors cursor-pointer ${
              tab === 'register'
                ? 'bg-white text-[#2F7D12] shadow-2xs dark:bg-[#26292B] dark:text-[#9FE870]'
                : 'text-[#666A64] dark:text-[#8E9396]'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {tab === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
              >
                Nama Panggilan
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8F8A]" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Taqiyuddin"
                  className="w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] py-2.5 pl-9.5 pr-3 text-[13.5px] font-semibold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
            >
              Email
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8F8A]" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] py-2.5 pl-9.5 pr-3 text-[13.5px] font-semibold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-pass"
              className="block text-[12px] font-extrabold text-[#5C615D] dark:text-[#969B9E]"
            >
              Password (min. 8 karakter)
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8F8A]" />
              <input
                id="auth-pass"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#DCD4C6] bg-[#F8F5EE] py-2.5 pl-9.5 pr-3 text-[13.5px] font-semibold text-[#1C1F1D] focus:border-[#163300] focus:outline-none dark:border-[#2E3235] dark:bg-[#151718] dark:text-white dark:focus:border-[#9FE870]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-[12.5px] font-extrabold text-[#B91C1C] dark:bg-[#2A1717] dark:text-[#F87171]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full rounded-xl border border-[#0E2200] border-b-[3px] bg-[#163300] py-3 text-[14px] font-extrabold text-[#9FE870] hover:bg-[#1F4500] disabled:opacity-50 cursor-pointer dark:border-[#78C946] dark:bg-[#9FE870] dark:text-[#163300]"
          >
            {submitting
              ? 'Memproses...'
              : tab === 'login'
                ? 'Masuk ke Akun Cloud'
                : 'Buat Akun Cloud'}
          </button>

          <p className="text-center text-[11.5px] font-semibold text-[#757872] dark:text-[#8E9396]">
            Password di-hash PBKDF2-SHA256 (100.000 iterasi) & tidak pernah disimpan polos.
          </p>
        </form>
      </div>
    </div>
  );
}
