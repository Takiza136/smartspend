import { useCallback, useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import HomeTab from './components/HomeTab';
import QuestsTab from './components/QuestsTab';
import HistoryTab from './components/HistoryTab';
import ProfileTab from './components/ProfileTab';
import AddTransactionModal from './components/AddTransactionModal';
import AuthModal from './components/AuthModal';
import CelebrationToast from './components/CelebrationToast';
import { useTheme } from './hooks/useTheme';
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
  exportDemoJson,
  getLocalTodayIso,
  importDemoJson,
  markDemoNoSpendDay,
  resetDemoWorkspace,
  updateDemoCategory,
  updateDemoSettings,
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
  const { theme, setTheme, toggleTheme } = useTheme();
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
  const [authModalOpen, setAuthModalOpen] = useState(false);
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

  // Global keyboard shortcut: press "N" or Ctrl/Cmd+K to quickly record a transaction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen || authModalOpen) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleOpenAddModal('pengeluaran');
        return;
      }

      if (!isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleOpenAddModal('pengeluaran');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, authModalOpen, handleOpenAddModal]);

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
            await cloudApi.updateTransaction(editingId, { ...payload, today });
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

  const handleSaveSettings = useCallback(
    async (payload: { name: string; dailyBudget: number }) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          await cloudApi.updateSettings(payload);
          await refreshCloud(selectedMonth);
        } else {
          setData(updateDemoSettings(payload, today, selectedMonth));
        }
        showToast('emerald', 'Pengaturan profil & budget disimpan.');
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast]
  );

  const handleExportJson = useCallback(() => {
    const json = exportDemoJson(today);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartspend-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('emerald', 'File backup JSON berhasil diunduh.');
  }, [today, showToast]);

  const handleImportJson = useCallback(
    (rawText: string) => {
      try {
        const next = importDemoJson(rawText, today, selectedMonth);
        setData(next);
        showToast('emerald', 'Backup JSON berhasil dipulihkan.');
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : 'Gagal membaca file backup JSON.');
      }
    },
    [today, selectedMonth, showToast]
  );

  const handleResetAll = useCallback(async () => {
    setBusy(true);
    try {
      const currentMonth = today.slice(0, 7);
      setSelectedMonth(currentMonth);
      if (mode === 'cloud') {
        await cloudApi.resetAllData();
        await refreshCloud(currentMonth);
        showToast('neutral', 'Semua data akun Cloud berhasil direset.');
      } else {
        setData(resetDemoWorkspace(today, currentMonth));
        showToast('neutral', 'Data demo dikembalikan ke kondisi awal.');
      }
    } catch (err) {
      showToast('rose', err instanceof Error ? err.message : 'Gagal mereset data.');
    } finally {
      setBusy(false);
    }
  }, [mode, today, refreshCloud, showToast]);

  const handleLogin = useCallback(
    async (payload: { email: string; password: string }) => {
      await cloudApi.login(payload);
      const currentMonth = today.slice(0, 7);
      setSelectedMonth(currentMonth);
      const cloudData = await cloudApi.getBootstrap(today, currentMonth);
      setMode('cloud');
      setData(cloudData);
      showToast('emerald', `Selamat datang kembali, ${cloudData.user.name}!`, 'Tersambung ke Cloudflare D1');
    },
    [today, showToast]
  );

  const handleRegister = useCallback(
    async (payload: { name: string; email: string; password: string; dailyBudget: number }) => {
      await cloudApi.register(payload);
      const currentMonth = today.slice(0, 7);
      setSelectedMonth(currentMonth);
      const cloudData = await cloudApi.getBootstrap(today, currentMonth);
      setMode('cloud');
      setData(cloudData);
      showToast('amber', `Akun Cloud dibuat!`, `Halo ${cloudData.user.name}, data tersimpan aman di D1.`);
    },
    [today, showToast]
  );

  const handleLogout = useCallback(async () => {
    setBusy(true);
    try {
      await cloudApi.logout();
      const currentMonth = today.slice(0, 7);
      setMode('demo');
      setSelectedMonth(currentMonth);
      setData(buildDemoBootstrap(today, currentMonth));
      showToast('neutral', 'Berhasil keluar — kembali ke Mode Demo Lokal.');
    } finally {
      setBusy(false);
    }
  }, [today, showToast]);

  const todayTxCount = data.todayTransactions.length;
  const checkedInToday = todayTxCount > 0 || data.noSpendToday;
  const unclaimedQuestsCount = data.quests.filter((q) => q.completed && !q.claimed).length;

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        data={data}
        mode={mode}
        theme={theme}
        onSetTheme={setTheme}
        onToggleTheme={toggleTheme}
        checkedInToday={checkedInToday}
        unclaimedQuestsCount={unclaimedQuestsCount}
        busy={busy}
        onQuickAdd={() => handleOpenAddModal('pengeluaran')}
        onClaimQuest={handleClaimQuest}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onResetDemo={handleResetAll}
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
          <ProfileTab
            data={data}
            mode={mode}
            busy={busy}
            onChangeMonth={handleChangeMonth}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
            onSaveSettings={handleSaveSettings}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetAll={handleResetAll}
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

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        defaultDailyBudget={data.user.dailyBudget}
      />

      <CelebrationToast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
