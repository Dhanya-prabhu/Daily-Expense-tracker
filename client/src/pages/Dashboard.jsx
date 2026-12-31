import { useCallback, useEffect, useState } from 'react';
import {
  extractErrorMessage,
  fetchDashboardSummary,
} from '../services/expenseService';
import { formatCurrency } from '../utils/constants';
import SummaryCard from '../components/SummaryCard';
import ExpenseChart from '../components/ExpenseChart';
import ExpenseTable from '../components/ExpenseTable';
import {
  RupeeIcon,
  CalendarDayIcon,
  CalendarIcon,
  ReceiptIcon,
  AlertCircleIcon,
  ArrowRightIcon,
} from '../components/Icons';

/**
 * Dashboard page showing live MongoDB-backed summary cards, category chart,
 * and recent transactions.
 */
const Dashboard = ({
  refreshKey,
  onNavigate,
  onEditExpense,
  onDeleteExpense,
  onServerStatusChange,
}) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchDashboardSummary();
      setSummary(response.data);
      onServerStatusChange?.('online');
    } catch (err) {
      setError(extractErrorMessage(err));
      onServerStatusChange?.('offline');
    } finally {
      setLoading(false);
    }
  }, [onServerStatusChange]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, refreshKey]);

  if (loading && !summary) {
    return (
      <div className="card loading-state" id="dashboard-loading">
        <div className="spinner" aria-hidden="true" />
        <p>Loading dashboard statistics...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {error && (
        <div className="error-banner" role="alert" id="dashboard-error-banner">
          <div className="error-banner-left">
            <AlertCircleIcon size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={loadSummary}>
            Retry
          </button>
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <section className="summary-grid" aria-label="Expense summary statistics">
        <SummaryCard
          id="card-total-expenses"
          label="Total Expenses"
          value={formatCurrency(summary?.totalExpenses || 0)}
          helper="All recorded spending"
          icon={RupeeIcon}
          tone="indigo"
        />
        <SummaryCard
          id="card-today-expenses"
          label="Today's Expenses"
          value={formatCurrency(summary?.todayExpenses || 0)}
          helper={`${summary?.todayTransactions || 0} ${
            summary?.todayTransactions === 1 ? 'transaction' : 'transactions'
          } today`}
          icon={CalendarDayIcon}
          tone="blue"
        />
        <SummaryCard
          id="card-month-expenses"
          label="This Month's Expenses"
          value={formatCurrency(summary?.monthExpenses || 0)}
          helper={`${summary?.monthTransactions || 0} ${
            summary?.monthTransactions === 1 ? 'transaction' : 'transactions'
          } this month`}
          icon={CalendarIcon}
          tone="emerald"
        />
        <SummaryCard
          id="card-total-transactions"
          label="Total Transactions"
          value={summary?.totalTransactions ?? 0}
          helper="Saved in MongoDB"
          icon={ReceiptIcon}
          tone="amber"
        />
      </section>

      {/* Main Dashboard Grid: Recent Transactions + Category Chart */}
      <section className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Transactions</h2>
              <p className="card-subtitle">Your 5 latest recorded expenses</p>
            </div>
            <button
              id="dashboard-view-all-btn"
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('expenses')}
            >
              View All
              <ArrowRightIcon size={15} />
            </button>
          </div>

          <ExpenseTable
            expenses={summary?.recentExpenses || []}
            onEdit={onEditExpense}
            onDelete={onDeleteExpense}
            onEmptyAction={() => onNavigate('add')}
            compact
          />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Spending by Category</h2>
              <p className="card-subtitle">Live distribution across all records</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('analytics')}
            >
              Analytics
              <ArrowRightIcon size={15} />
            </button>
          </div>

          <ExpenseChart data={summary?.categoryBreakdown || []} />
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
