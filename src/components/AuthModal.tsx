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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border-2 border-neutral-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 id="auth-modal-title" className="text-[16px] font-bold text-neutral-950">
                Akun Cloud Cloudflare D1
              </h2>
              <p className="text-[12px] text-neutral-500">
                Sinkron aman antar perangkat · Cookie HttpOnly
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-2xl bg-neutral-100 p-1 text-[13px] font-bold">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`rounded-xl py-2 transition-colors cursor-pointer ${
              tab === 'login' ? 'bg-white text-neutral-950 shadow-2xs' : 'text-neutral-500'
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
              tab === 'register' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-neutral-500'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {tab === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-[12px] font-semibold text-neutral-600">
                Nama Panggilan
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Taqiyuddin"
                  className="w-full rounded-xl border-2 border-neutral-200 py-2.5 pl-9.5 pr-3 text-[13px] text-neutral-950 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-[12px] font-semibold text-neutral-600">
              Email
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border-2 border-neutral-200 py-2.5 pl-9.5 pr-3 text-[13px] text-neutral-950 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-pass" className="block text-[12px] font-semibold text-neutral-600">
              Password (min. 8 karakter)
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="auth-pass"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border-2 border-neutral-200 py-2.5 pl-9.5 pr-3 text-[13px] text-neutral-950 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] font-semibold text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 py-3 text-[13.5px] font-bold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Memproses...'
              : tab === 'login'
                ? 'Masuk ke Akun Cloud'
                : 'Buat Akun Cloud'}
          </button>

          <p className="text-center text-[11.5px] text-neutral-400">
            Password di-hash PBKDF2-SHA256 (100.000 iterasi) & tidak pernah disimpan polos.
          </p>
        </form>
      </div>
    </div>
  );
}
