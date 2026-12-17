import { useCallback, useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import HomeTab from './components/HomeTab';
import QuestsTab from './components/QuestsTab';
import HistoryTab from './components/HistoryTab';
import AddTransactionModal from './components/AddTransactionModal';
import CelebrationToast from './components/CelebrationToast';
import TabPreviewPlaceholder from './components/TabPreviewPlaceholder';
import { cloudApi } from './services/api';
import {
  addDemoTransaction,
  buildDemoBootstrap,
  buyDemoShopItem,
  claimDemoQuest,
  createDemoCategory,
  createDemoGoal,
  deleteDemoCategory,
  deleteDemoGoal,
  deleteDemoTransaction,
  depositDemoGoal,
  getLocalTodayIso,
  markDemoNoSpendDay,
  resetDemoWorkspace,
  updateDemoCategory,
  updateDemoTransaction,
} from './store/demoStore';
import type {
  AddTransactionPayload,
  BootstrapData,
  NavTab,
  StorageMode,
  ToastNotice,
  TransactionItem,
} from './types/app';
import type { TransactionType } from '../lib/finance.mjs';

export default function App() {
  const [today] = useState(() => getLocalTodayIso());
  const [selectedMonth, setSelectedMonth] = useState(() => getLocalTodayIso().slice(0, 7));
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [mode, setMode] = useState<StorageMode>('demo');
  const [data, setData] = useState<BootstrapData>(() =>
    buildDemoBootstrap(getLocalTodayIso(), getLocalTodayIso().slice(0, 7))
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('pengeluaran');
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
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

  const refreshCloud = useCallback(
    async (monthKey: string) => {
      const cloudData = await cloudApi.getBootstrap(today, monthKey);
      setData(cloudData);
      return cloudData;
    },
    [today]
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

  const handleChangeMonth = useCallback(
    async (nextMonth: string) => {
      setSelectedMonth(nextMonth);
      if (mode === 'cloud') {
        try {
          await refreshCloud(nextMonth);
        } catch (err) {
          showToast('rose', err instanceof Error ? err.message : 'Gagal memuat bulan.');
        }
      } else {
        setData(buildDemoBootstrap(today, nextMonth));
      }
    },
    [mode, today, refreshCloud, showToast]
  );

  const handleOpenAddModal = useCallback((defaultType: TransactionType) => {
    setEditingTx(null);
    setModalType(defaultType);
    setModalOpen(true);
  }, []);

  const handleEditTransaction = useCallback((tx: TransactionItem) => {
    setEditingTx(tx);
    setModalType(tx.type);
    setModalOpen(true);
  }, []);

  const handleSaveTransaction = useCallback(
    async (payload: AddTransactionPayload, editingId?: string) => {
      setBusy(true);
      try {
        if (editingId) {
          if (mode === 'cloud') {
            await cloudApi.updateTransaction(editingId, payload);
            await refreshCloud(selectedMonth);
          } else {
            setData(updateDemoTransaction(editingId, payload, today, selectedMonth));
          }
          showToast('emerald', 'Transaksi berhasil diperbarui.');
          return;
        }

        if (mode === 'cloud') {
          const res = await cloudApi.createTransaction({ ...payload, today });
          const refreshed = await refreshCloud(selectedMonth);
          if (res.feedback.lostHeart) {
            showToast(
              'rose',
              'Batas harian terlewati (-1 Heart)',
              'Tenang, pulihkan lagi lewat No-Spend Day atau Toko Koin.'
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
          const res = addDemoTransaction(payload, today, selectedMonth);
          setData(res.data);
          if (res.feedback.lostHeart) {
            showToast(
              'rose',
              'Batas harian terlewati (-1 Heart)',
              'Tenang, pulihkan lagi lewat No-Spend Day atau Toko Koin.'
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
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleDeleteTransaction = useCallback(
    async (id: string) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.deleteTransaction(id);
          await refreshCloud(selectedMonth);
        } else {
          setData(deleteDemoTransaction(id, today, selectedMonth));
        }
        showToast('neutral', 'Transaksi dihapus.');
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal menghapus transaksi.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleMarkNoSpend = useCallback(async () => {
    setBusy(true);
    try {
      if (mode === 'cloud') {
        const res = await cloudApi.markNoSpendDay(today);
        const refreshed = await refreshCloud(selectedMonth);
        showToast(
          'amber',
          `No-Spend Day! Streak ${refreshed.user.streak} hari!`,
          `+${res.feedback.xpDelta} XP · +${res.feedback.coinsDelta} Koin${
            res.feedback.restoredHeart ? ' · +1 Heart pulih' : ''
          }`
        );
      } else {
        const res = markDemoNoSpendDay(today, selectedMonth);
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
  }, [mode, today, selectedMonth, refreshCloud, showToast]);

  const handleClaimQuest = useCallback(
    async (questId: string) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          const res = await cloudApi.claimQuest(questId, today);
          await refreshCloud(selectedMonth);
          showToast(
            'amber',
            'Hadiah misi diklaim!',
            `+${res.rewardXp} XP · +${res.rewardCoins} Koin Hemat`
          );
        } else {
          const res = claimDemoQuest(questId, today, selectedMonth);
          setData(res.data);
          showToast(
            'amber',
            'Hadiah misi diklaim!',
            `+${res.rewardXp} XP · +${res.rewardCoins} Koin Hemat`
          );
        }
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal mengklaim misi.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleBuyShopItem = useCallback(
    async (itemId: 'streak-freeze' | 'heart-refill') => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.buyShopItem(itemId);
          await refreshCloud(selectedMonth);
        } else {
          setData(buyDemoShopItem(itemId, today, selectedMonth));
        }
        showToast(
          'emerald',
          itemId === 'streak-freeze'
            ? 'Streak Freeze berhasil dibeli!'
            : '+1 Budget Heart berhasil dipulihkan!'
        );
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal menukar koin.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleCreateGoal = useCallback(
    async (payload: { title: string; targetAmount: number }) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.createGoal(payload);
          await refreshCloud(selectedMonth);
        } else {
          setData(createDemoGoal(payload, today, selectedMonth));
        }
        showToast('emerald', `Celengan "${payload.title}" dibuat.`);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal membuat celengan.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleDepositGoal = useCallback(
    async (goalId: string, amount: number) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          const res = await cloudApi.depositGoal(goalId, amount, today);
          await refreshCloud(selectedMonth);
          showToast(
            'emerald',
            'Saldo berhasil disisihkan ke celengan!',
            res.xpDelta > 0 ? `+${res.xpDelta} XP · +${res.coinsDelta} Koin Hemat` : undefined
          );
        } else {
          const res = depositDemoGoal(goalId, amount, today, selectedMonth);
          setData(res.data);
          showToast(
            'emerald',
            'Saldo berhasil disisihkan ke celengan!',
            res.xpDelta > 0 ? `+${res.xpDelta} XP · +${res.coinsDelta} Koin Hemat` : undefined
          );
        }
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal mengisi celengan.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleDeleteGoal = useCallback(
    async (goalId: string) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.deleteGoal(goalId);
          await refreshCloud(selectedMonth);
        } else {
          setData(deleteDemoGoal(goalId, today, selectedMonth));
        }
        showToast('neutral', 'Celengan target dihapus.');
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal menghapus celengan.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleCreateCategory = useCallback(
    async (payload: { name: string; type: TransactionType }) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.createCategory(payload);
          await refreshCloud(selectedMonth);
        } else {
          setData(createDemoCategory(payload, today, selectedMonth));
        }
        showToast('emerald', `Kategori "${payload.name}" ditambahkan.`);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal menambah kategori.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleUpdateCategory = useCallback(
    async (id: string, payload: { name: string; type: TransactionType }) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.updateCategory(id, payload);
          await refreshCloud(selectedMonth);
        } else {
          setData(updateDemoCategory(id, payload, today, selectedMonth));
        }
        showToast('emerald', 'Kategori diperbarui.');
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal memperbarui kategori.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleDeleteCategory = useCallback(
    async (id: string) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.deleteCategory(id);
          await refreshCloud(selectedMonth);
        } else {
          setData(deleteDemoCategory(id, today, selectedMonth));
        }
        showToast('neutral', 'Kategori dihapus.');
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal menghapus kategori.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleResetDemo = useCallback(() => {
    const currentMonth = today.slice(0, 7);
    setSelectedMonth(currentMonth);
    const fresh = resetDemoWorkspace(today, currentMonth);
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
        {activeTab === 'home' && (
          <HomeTab
            data={data}
            busy={busy}
            onOpenAddModal={handleOpenAddModal}
            onMarkNoSpend={handleMarkNoSpend}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'quests' && (
          <QuestsTab
            data={data}
            busy={busy}
            onClaimQuest={handleClaimQuest}
            onBuyShopItem={handleBuyShopItem}
            onCreateGoal={handleCreateGoal}
            onDepositGoal={handleDepositGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab
            data={data}
            busy={busy}
            onChangeMonth={handleChangeMonth}
            onOpenAddModal={handleOpenAddModal}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onCreateCategory={handleCreateCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        )}

        {activeTab === 'profile' && (
          <TabPreviewPlaceholder
            tab="profile"
            data={data}
            onBackHome={() => setActiveTab('home')}
          />
        )}
      </AppShell>

      <AddTransactionModal
        open={modalOpen}
        defaultType={modalType}
        editingTransaction={editingTx}
        today={today}
        categories={data.categories}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleSaveTransaction}
      />

      <CelebrationToast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
