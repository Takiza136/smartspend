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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border-2 border-[#CFE0D7] bg-white p-6 shadow-2xl dark:border-[#2C4451] dark:bg-[#1B2C35]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-[#CE82FF]/20 dark:text-[#D99BFF]">
              <Cloud className="h-5.5 w-5.5" />
            </div>
            <div>
              <h2
                id="auth-modal-title"
                className="text-[17px] font-extrabold text-[#14232B] dark:text-white"
              >
                Akun Cloud Cloudflare D1
              </h2>
              <p className="text-[12px] font-semibold text-[#5E7B87] dark:text-[#8CA8B7]">
                Sinkron aman antar perangkat · Cookie HttpOnly
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-xl p-1.5 text-[#7894A3] hover:bg-[#EAF2EE] hover:text-[#14232B] cursor-pointer dark:hover:bg-[#253A46] dark:hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-2xl border-2 border-[#D4E3DB] bg-[#E8F1EC] p-1 text-[13.5px] font-extrabold dark:border-[#2A404D] dark:bg-[#142229]">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              tab === 'login'
                ? 'bg-white text-[#14232B] shadow-2xs dark:bg-[#253B47] dark:text-white'
                : 'text-[#526E7A] dark:text-[#7894A3]'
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
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              tab === 'register'
                ? 'bg-white text-emerald-700 shadow-2xs dark:bg-[#253B47] dark:text-[#7CE82B]'
                : 'text-[#526E7A] dark:text-[#7894A3]'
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
                className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
              >
                Nama Panggilan
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7894A3]" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Taqiyuddin"
                  className="w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] py-2.5 pl-9.5 pr-3 text-[13.5px] font-semibold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
            >
              Email
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7894A3]" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] py-2.5 pl-9.5 pr-3 text-[13.5px] font-semibold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-pass"
              className="block text-[12px] font-extrabold text-[#526E7A] dark:text-[#8CA8B7]"
            >
              Password (min. 8 karakter)
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7894A3]" />
              <input
                id="auth-pass"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border-2 border-[#CFE0D7] bg-[#F5FAF7] py-2.5 pl-9.5 pr-3 text-[13.5px] font-semibold text-[#14232B] focus:border-emerald-500 focus:outline-none dark:border-[#2B4350] dark:bg-[#142229] dark:text-white dark:focus:border-[#58CC02]"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-100 px-3 py-2 text-[12.5px] font-extrabold text-rose-700 dark:bg-[#FF4B4B]/20 dark:text-[#FF7878]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full rounded-2xl border-2 border-[#46A302] border-b-[4px] bg-[#58CC02] py-3 text-[14px] font-extrabold text-[#0B2304] hover:bg-[#64DF06] disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Memproses...'
              : tab === 'login'
                ? 'Masuk ke Akun Cloud'
                : 'Buat Akun Cloud'}
          </button>

          <p className="text-center text-[11.5px] font-semibold text-[#6E8A98] dark:text-[#7894A3]">
            Password di-hash PBKDF2-SHA256 (100.000 iterasi) & tidak pernah disimpan polos.
          </p>
        </form>
      </div>
    </div>
  );
}
