import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Notification from './components/Notification';
import EditExpenseModal from './components/EditExpenseModal';
import ConfirmModal from './components/ConfirmModal';
import Dashboard from './pages/Dashboard';
import AllExpenses from './pages/AllExpenses';
import AddExpense from './pages/AddExpense';
import Analytics from './pages/Analytics';
import {
  checkServerHealth,
  createExpense,
  updateExpense,
  deleteExpense,
  extractErrorMessage,
} from './services/expenseService';

/**
 * Root application component managing navigation, global CRUD mutations,
 * modals, notifications, and live backend health status.
 */
function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState('checking');
  const [refreshKey, setRefreshKey] = useState(0);

  // Notification toast state
  const [notification, setNotification] = useState(null);

  // Mutation / modal states
  const [isCreating, setIsCreating] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message, id: Date.now() });
  }, []);

  // Automatically hide toast notifications after 4 seconds
  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => setNotification(null), 4000);
    return () => clearTimeout(timer);
  }, [notification]);

  // Verify backend + MongoDB connectivity on initial load
  const verifyHealth = useCallback(async () => {
    try {
      const data = await checkServerHealth();
      setServerStatus(data.database === 'connected' ? 'online' : 'offline');
    } catch {
      setServerStatus('offline');
    }
  }, []);

  useEffect(() => {
    verifyHealth();
  }, [verifyHealth]);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleManualRefresh = useCallback(() => {
    verifyHealth();
    triggerRefresh();
  }, [verifyHealth, triggerRefresh]);

  const handleCreateExpense = async (payload) => {
    setIsCreating(true);
    try {
      await createExpense(payload);
      setServerStatus('online');
      showNotification('success', 'Expense added successfully.');
      triggerRefresh();
      setActivePage('expenses');
      return true;
    } catch (error) {
      showNotification('error', extractErrorMessage(error));
      if (!error.response) setServerStatus('offline');
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateExpense = async (payload) => {
    if (!editingExpense) return false;
    setIsUpdating(true);
    try {
      await updateExpense(editingExpense._id, payload);
      setServerStatus('online');
      setEditingExpense(null);
      showNotification('success', 'Expense updated successfully.');
      triggerRefresh();
      return true;
    } catch (error) {
      showNotification('error', extractErrorMessage(error));
      if (!error.response) setServerStatus('offline');
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense) return;
    setIsDeleting(true);
    try {
      await deleteExpense(deletingExpense._id);
      setServerStatus('online');
      setDeletingExpense(null);
      showNotification('success', 'Expense deleted successfully.');
      triggerRefresh();
    } catch (error) {
      showNotification('error', extractErrorMessage(error));
      if (!error.response) setServerStatus('offline');
    } finally {
      setIsDeleting(false);
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'expenses':
        return (
          <AllExpenses
            refreshKey={refreshKey}
            onNavigate={setActivePage}
            onEditExpense={setEditingExpense}
            onDeleteExpense={setDeletingExpense}
            onServerStatusChange={setServerStatus}
          />
        );
      case 'add':
        return (
          <AddExpense
            onCreateExpense={handleCreateExpense}
            isSubmitting={isCreating}
          />
        );
      case 'analytics':
        return (
          <Analytics
            refreshKey={refreshKey}
            onServerStatusChange={setServerStatus}
          />
        );
      case 'dashboard':
      default:
        return (
          <Dashboard
            refreshKey={refreshKey}
            onNavigate={setActivePage}
            onEditExpense={setEditingExpense}
            onDeleteExpense={setDeletingExpense}
            onServerStatusChange={setServerStatus}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        serverStatus={serverStatus}
      />

      <div className="app-main">
        <Header
          activePage={activePage}
          onOpenMenu={() => setSidebarOpen(true)}
          onAddClick={() => setActivePage('add')}
          onRefresh={handleManualRefresh}
          isRefreshing={false}
        />

        <main className="main-content">{renderPage()}</main>
      </div>

      <EditExpenseModal
        expense={editingExpense}
        isSubmitting={isUpdating}
        onSubmit={handleUpdateExpense}
        onClose={() => !isUpdating && setEditingExpense(null)}
      />

      <ConfirmModal
        expense={deletingExpense}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeletingExpense(null)}
      />

      <Notification
        notification={notification}
        onDismiss={() => setNotification(null)}
      />
    </div>
  );
}

export default App;
