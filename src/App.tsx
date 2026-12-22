import { useCallback, useEffect, useState } from 'react';
import AppShell from './components/AppShell';
import HomeTab from './components/HomeTab';
import QuestsTab from './components/QuestsTab';
import HistoryTab from './components/HistoryTab';
import ProfileTab from './components/ProfileTab';
import AddTransactionModal from './components/AddTransactionModal';
import AuthModal from './components/AuthModal';
import CelebrationToast from './components/CelebrationToast';
import { useLanguage } from './contexts/LanguageContext';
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
  const { t } = useLanguage();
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
          showToast('rose', err instanceof Error ? err.message : t.toasts.monthLoadFailed);
        }
      } else {
        setData(buildDemoBootstrap(today, nextMonth));
      }
    },
    [mode, today, refreshCloud, showToast, t]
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
          showToast('emerald', t.toasts.txUpdated);
          return;
        }

        if (mode === 'cloud') {
          const res = await cloudApi.createTransaction({ ...payload, today });
          const refreshed = await refreshCloud(selectedMonth);
          if (res.feedback.lostHeart) {
            showToast('rose', t.toasts.overBudgetTitle, t.toasts.overBudgetDetail);
          } else if (res.feedback.xpDelta > 0) {
            showToast(
              'amber',
              t.toasts.streakLitTitle(refreshed.user.streak),
              t.toasts.xpCoinsDetail(res.feedback.xpDelta, res.feedback.coinsDelta)
            );
          } else {
            showToast('emerald', t.toasts.txSaved);
          }
        } else {
          const res = addDemoTransaction(payload, today, selectedMonth);
          setData(res.data);
          if (res.feedback.lostHeart) {
            showToast('rose', t.toasts.overBudgetTitle, t.toasts.overBudgetDetail);
          } else if (res.feedback.xpDelta > 0) {
            showToast(
              'amber',
              t.toasts.streakLitTitle(res.data.user.streak),
              t.toasts.xpCoinsDetail(res.feedback.xpDelta, res.feedback.coinsDelta)
            );
          } else {
            showToast('emerald', t.toasts.txSaved);
          }
        }
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('neutral', t.toasts.txDeleted);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.txDeleteFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
  );

  const handleMarkNoSpend = useCallback(async () => {
    setBusy(true);
    try {
      if (mode === 'cloud') {
        const res = await cloudApi.markNoSpendDay(today);
        const refreshed = await refreshCloud(selectedMonth);
        showToast(
          'amber',
          t.toasts.noSpendTitle(refreshed.user.streak),
          t.toasts.noSpendDetail(
            res.feedback.xpDelta,
            res.feedback.coinsDelta,
            res.feedback.restoredHeart
          )
        );
      } else {
        const res = markDemoNoSpendDay(today, selectedMonth);
        setData(res.data);
        showToast(
          'amber',
          t.toasts.noSpendTitle(res.data.user.streak),
          t.toasts.noSpendDetail(
            res.feedback.xpDelta,
            res.feedback.coinsDelta,
            res.feedback.restoredHeart
          )
        );
      }
    } catch (err) {
      showToast('rose', err instanceof Error ? err.message : t.toasts.noSpendFailed);
    } finally {
      setBusy(false);
    }
  }, [mode, today, selectedMonth, refreshCloud, showToast, t]);

  const handleClaimQuest = useCallback(
    async (questId: string) => {
      setBusy(true);
      try {
        if (mode === 'cloud') {
          const res = await cloudApi.claimQuest(questId, today);
          await refreshCloud(selectedMonth);
          showToast(
            'amber',
            t.toasts.questClaimedTitle,
            t.toasts.xpCoinsDetail(res.rewardXp, res.rewardCoins)
          );
        } else {
          const res = claimDemoQuest(questId, today, selectedMonth);
          setData(res.data);
          showToast(
            'amber',
            t.toasts.questClaimedTitle,
            t.toasts.xpCoinsDetail(res.rewardXp, res.rewardCoins)
          );
        }
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.questClaimFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
          itemId === 'streak-freeze' ? t.toasts.freezeBought : t.toasts.heartRefilled
        );
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.shopFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('emerald', t.toasts.goalCreated(payload.title));
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.goalCreateFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
            t.toasts.goalDeposited,
            res.xpDelta > 0 ? t.toasts.xpCoinsDetail(res.xpDelta, res.coinsDelta) : undefined
          );
        } else {
          const res = depositDemoGoal(goalId, amount, today, selectedMonth);
          setData(res.data);
          showToast(
            'emerald',
            t.toasts.goalDeposited,
            res.xpDelta > 0 ? t.toasts.xpCoinsDetail(res.xpDelta, res.coinsDelta) : undefined
          );
        }
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.goalDepositFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('neutral', t.toasts.goalDeleted);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.goalDeleteFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('emerald', t.toasts.categoryCreated(payload.name));
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.categoryCreateFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('emerald', t.toasts.categoryUpdated);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.categoryUpdateFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('neutral', t.toasts.categoryDeleted);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.categoryDeleteFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
        showToast('emerald', t.toasts.settingsSaved);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.settingsSaveFailed);
      } finally {
        setBusy(false);
      }
    },
    [mode, today, selectedMonth, refreshCloud, showToast, t]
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
    showToast('emerald', t.toasts.jsonExported);
  }, [today, showToast, t]);

  const handleImportJson = useCallback(
    (rawText: string) => {
      try {
        const next = importDemoJson(rawText, today, selectedMonth);
        setData(next);
        showToast('emerald', t.toasts.jsonImported);
      } catch (err) {
        showToast('rose', err instanceof Error ? err.message : t.toasts.jsonImportFailed);
      }
    },
    [today, selectedMonth, showToast, t]
  );

  const handleResetAll = useCallback(async () => {
    setBusy(true);
    try {
      const currentMonth = today.slice(0, 7);
      setSelectedMonth(currentMonth);
      if (mode === 'cloud') {
        await cloudApi.resetAllData();
        await refreshCloud(currentMonth);
        showToast('neutral', t.toasts.cloudResetDone);
      } else {
        setData(resetDemoWorkspace(today, currentMonth));
        showToast('neutral', t.toasts.demoResetDone);
      }
    } catch (err) {
      showToast('rose', err instanceof Error ? err.message : t.toasts.resetFailed);
    } finally {
      setBusy(false);
    }
  }, [mode, today, refreshCloud, showToast, t]);

  const handleLogin = useCallback(
    async (payload: { email: string; password: string }) => {
      await cloudApi.login(payload);
      const currentMonth = today.slice(0, 7);
      setSelectedMonth(currentMonth);
      const cloudData = await cloudApi.getBootstrap(today, currentMonth);
      setMode('cloud');
      setData(cloudData);
      showToast('emerald', t.toasts.welcomeBack(cloudData.user.name), t.toasts.connectedD1);
    },
    [today, showToast, t]
  );

  const handleRegister = useCallback(
    async (payload: { name: string; email: string; password: string; dailyBudget: number }) => {
      await cloudApi.register(payload);
      const currentMonth = today.slice(0, 7);
      setSelectedMonth(currentMonth);
      const cloudData = await cloudApi.getBootstrap(today, currentMonth);
      setMode('cloud');
      setData(cloudData);
      showToast('amber', t.toasts.cloudCreatedTitle, t.toasts.cloudCreatedDetail(cloudData.user.name));
    },
    [today, showToast, t]
  );

  const handleLogout = useCallback(async () => {
    setBusy(true);
    try {
      await cloudApi.logout();
      const currentMonth = today.slice(0, 7);
      setMode('demo');
      setSelectedMonth(currentMonth);
      setData(buildDemoBootstrap(today, currentMonth));
      showToast('neutral', t.toasts.loggedOut);
    } finally {
      setBusy(false);
    }
  }, [today, showToast, t]);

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
