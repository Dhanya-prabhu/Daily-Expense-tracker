import { useCallback, useEffect, useState } from 'react';
import { extractErrorMessage, fetchAnalytics } from '../services/expenseService';
import { formatCurrency, getCategoryMeta } from '../utils/constants';
import SummaryCard from '../components/SummaryCard';
import ExpenseChart, { MonthlyBarChart } from '../components/ExpenseChart';
import {
  RupeeIcon,
  ReceiptIcon,
  TrendUpIcon,
  ChartIcon,
  AlertCircleIcon,
} from '../components/Icons';

/**
 * Expense Analytics page presenting real MongoDB aggregation results:
 * total spending, average transaction, highest spending category,
 * category distribution, monthly bar chart, and payment method breakdown.
 */
const Analytics = ({ refreshKey, onServerStatusChange }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchAnalytics();
      setAnalytics(response.data);
      onServerStatusChange?.('online');
    } catch (err) {
      setError(extractErrorMessage(err));
      onServerStatusChange?.('offline');
    } finally {
      setLoading(false);
    }
  }, [onServerStatusChange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, refreshKey]);

  if (loading && !analytics) {
    return (
      <div className="card loading-state" id="analytics-loading">
        <div className="spinner" aria-hidden="true" />
        <p>Calculating analytics from MongoDB...</p>
      </div>
    );
  }

  const highest = analytics?.highestCategory;
  const categories = analytics?.categoryBreakdown || [];
  const monthly = analytics?.monthlySummary || [];
  const payments = analytics?.paymentMethodBreakdown || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {error && (
        <div className="error-banner" role="alert">
          <div className="error-banner-left">
            <AlertCircleIcon size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={loadAnalytics}>
            Retry
          </button>
        </div>
      )}

      {/* Key Analytics Cards */}
      <section className="analytics-kpi-grid" aria-label="Analytics highlights">
        <SummaryCard
          id="analytics-total"
          label="Total Expenditure"
          value={formatCurrency(analytics?.totalExpenses || 0)}
          helper="Cumulative across all months"
          icon={RupeeIcon}
          tone="indigo"
        />
        <SummaryCard
          id="analytics-highest"
          label="Highest Spending Category"
          value={highest ? highest.category : '—'}
          helper={
            highest
              ? `${formatCurrency(highest.total)} (${highest.percentage}% of total)`
              : 'No data recorded yet'
          }
          icon={TrendUpIcon}
          tone="amber"
        />
        <SummaryCard
          id="analytics-average"
          label="Average Expense"
          value={formatCurrency(analytics?.averageExpense || 0)}
          helper="Per recorded transaction"
          icon={ChartIcon}
          tone="blue"
        />
        <SummaryCard
          id="analytics-count"
          label="Total Transactions"
          value={analytics?.totalTransactions ?? 0}
          helper={`Across ${monthly.length} ${monthly.length === 1 ? 'month' : 'months'}`}
          icon={ReceiptIcon}
          tone="emerald"
        />
      </section>

      {/* Charts Row */}
      <section className="analytics-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Spending Summary</h2>
              <p className="card-subtitle">Total amount spent per calendar month</p>
            </div>
          </div>
          <MonthlyBarChart data={monthly} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category-Wise Distribution</h2>
              <p className="card-subtitle">Share of total spending by category</p>
            </div>
          </div>
          <ExpenseChart data={categories} showLegend={false} />
        </div>
      </section>

      {/* Breakdown Lists */}
      <section className="analytics-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category Breakdown</h2>
              <p className="card-subtitle">Ranked from highest to lowest spend</p>
            </div>
          </div>

          {categories.length === 0 ? (
            <p className="card-subtitle">No category breakdown available yet.</p>
          ) : (
            <div className="breakdown-list">
              {categories.map((item) => {
                const meta = getCategoryMeta(item.category);
                return (
                  <div className="breakdown-item" key={item.category}>
                    <div className="breakdown-row">
                      <span className="breakdown-name">
                        <span
                          className="legend-swatch"
                          style={{ backgroundColor: meta.color }}
                        />
                        {item.category}
                        <span className="breakdown-count">({item.count})</span>
                      </span>
                      <span className="breakdown-amount tabular-nums">
                        {formatCurrency(item.total)}{' '}
                        <span className="breakdown-count">{item.percentage}%</span>
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, item.percentage)}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Payment Methods Used</h2>
              <p className="card-subtitle">Total spent per payment method</p>
            </div>
          </div>

          {payments.length === 0 ? (
            <p className="card-subtitle">No payment method breakdown available yet.</p>
          ) : (
            <div className="breakdown-list">
              {payments.map((item) => (
                <div className="breakdown-item" key={item.paymentMethod}>
                  <div className="breakdown-row">
                    <span className="breakdown-name">
                      {item.paymentMethod}
                      <span className="breakdown-count">({item.count})</span>
                    </span>
                    <span className="breakdown-amount tabular-nums">
                      {formatCurrency(item.total)}{' '}
                      <span className="breakdown-count">{item.percentage}%</span>
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, item.percentage)}%`,
                        backgroundColor: '#0284C7',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Analytics;
