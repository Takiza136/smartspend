import { useCallback, useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import HomeTab from './components/HomeTab';
import AddTransactionModal from './components/AddTransactionModal';
import CelebrationToast from './components/CelebrationToast';
import TabPreviewPlaceholder from './components/TabPreviewPlaceholder';
import { cloudApi } from './services/api';
import {
  addDemoTransaction,
  buildDemoBootstrap,
  getLocalTodayIso,
  markDemoNoSpendDay,
  resetDemoWorkspace,
} from './store/demoStore';
import type {
  AddTransactionPayload,
  BootstrapData,
  NavTab,
  StorageMode,
  ToastNotice,
} from './types/app';
import type { TransactionType } from '../lib/finance.mjs';

export default function App() {
  const [today] = useState(() => getLocalTodayIso());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [mode, setMode] = useState<StorageMode>('demo');
  const [data, setData] = useState<BootstrapData>(() => buildDemoBootstrap(getLocalTodayIso()));
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('pengeluaran');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const showToast = useCallback(
    (tone: ToastNotice['tone'], title: string, detail?: string) => {
      const id = Date.now();
      setToast({ id, tone, title, detail });
      window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 3800);
    },
    []
  );

  // Check if user already has an authenticated Cloudflare D1 session cookie
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const me = await cloudApi.getMe();
      if (cancelled || !me?.user) return;
      try {
        const cloudData = await cloudApi.getBootstrap(today, today.slice(0, 7));
        if (!cancelled) {
          setMode('cloud');
          setData(cloudData);
        }
      } catch {
        // Keep demo fallback gracefully
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [today]);

  const handleOpenAddModal = useCallback((defaultType: TransactionType) => {
    setModalType(defaultType);
    setModalOpen(true);
  }, []);

  const handleCreateTransaction = useCallback(
    async (payload: AddTransactionPayload) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          const res = await cloudApi.createTransaction({ ...payload, today });
          const refreshed = await cloudApi.getBootstrap(today, data.month);
          setData(refreshed);
          if (res.feedback.lostHeart) {
            showToast(
              'rose',
              'Batas harian terlewati (-1 Heart)',
              'Tenang, pulihkan lagi lewat No-Spend Day atau Misi Harian.'
            );
          } else if (res.feedback.xpDelta > 0) {
            showToast(
              'amber',
              `Streak ${refreshed.user.streak} hari menyala!`,
              `+${res.feedback.xpDelta} XP · +${res.feedback.coinsDelta} Koin Hemat`
            );
          } else {
            showToast('emerald', 'Transaksi berhasil dicatat.');
          }
        } else {
          const res = addDemoTransaction(payload, today);
          setData(res.data);
          if (res.feedback.lostHeart) {
            showToast(
              'rose',
              'Batas harian terlewati (-1 Heart)',
              'Tenang, pulihkan lagi lewat No-Spend Day atau Misi Harian.'
            );
          } else if (res.feedback.xpDelta > 0) {
            showToast(
              'amber',
              `Streak ${res.data.user.streak} hari menyala!`,
              `+${res.feedback.xpDelta} XP · +${res.feedback.coinsDelta} Koin Hemat`
            );
          } else {
            showToast('emerald', 'Transaksi berhasil dicatat.');
          }
        }
      } finally {
        setBusy(false);
      }
    },
    [mode, today, data.month, showToast]
  );

  const handleMarkNoSpend = useCallback(async () => {
    setBusy(true);
    try {
      if (mode === 'cloud') {
        const res = await cloudApi.markNoSpendDay(today);
        const refreshed = await cloudApi.getBootstrap(today, data.month);
        setData(refreshed);
        showToast(
          'amber',
          `No-Spend Day! Streak ${refreshed.user.streak} hari!`,
          `+${res.feedback.xpDelta} XP · +${res.feedback.coinsDelta} Koin${
            res.feedback.restoredHeart ? ' · +1 Heart pulih' : ''
          }`
        );
      } else {
        const res = markDemoNoSpendDay(today);
        setData(res.data);
        showToast(
          'amber',
          `No-Spend Day! Streak ${res.data.user.streak} hari!`,
          `+${res.feedback.xpDelta} XP · +${res.feedback.coinsDelta} Koin${
            res.feedback.restoredHeart ? ' · +1 Heart pulih' : ''
          }`
        );
      }
    } catch (err) {
      showToast('rose', err instanceof Error ? err.message : 'Gagal menandai No-Spend Day.');
    } finally {
      setBusy(false);
    }
  }, [mode, today, data.month, showToast]);

  const handleResetDemo = useCallback(() => {
    const fresh = resetDemoWorkspace(today);
    setData(fresh);
    showToast('neutral', 'Data demo dikembalikan ke kondisi awal.');
  }, [today, showToast]);

  const todayTxCount = data.transactions.filter((tx) => tx.date === today).length;
  const checkedInToday = todayTxCount > 0 || data.noSpendToday;
  const unclaimedQuestsCount = data.quests.filter((q) => q.completed && !q.claimed).length;

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={data.user}
        mode={mode}
        checkedInToday={checkedInToday}
        unclaimedQuestsCount={unclaimedQuestsCount}
        onResetDemo={handleResetDemo}
      >
        {activeTab === 'home' ? (
          <HomeTab
            data={data}
            busy={busy}
            onOpenAddModal={handleOpenAddModal}
            onMarkNoSpend={handleMarkNoSpend}
            onNavigateTab={setActiveTab}
          />
        ) : (
          <TabPreviewPlaceholder
            tab={activeTab}
            data={data}
            onBackHome={() => setActiveTab('home')}
          />
        )}
      </AppShell>

      <AddTransactionModal
        open={modalOpen}
        defaultType={modalType}
        today={today}
        categories={data.categories}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateTransaction}
      />

      <CelebrationToast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
