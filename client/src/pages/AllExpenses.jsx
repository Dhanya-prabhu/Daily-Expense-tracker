import { useCallback, useEffect, useState } from 'react';
import { extractErrorMessage, fetchExpenses } from '../services/expenseService';
import { CATEGORIES, PAYMENT_METHODS, formatCurrency } from '../utils/constants';
import ExpenseTable from '../components/ExpenseTable';
import { SearchIcon, AlertCircleIcon, CloseIcon } from '../components/Icons';

const DEFAULT_FILTERS = {
  search: '',
  category: 'All',
  paymentMethod: 'All',
  date: '',
  startDate: '',
  endDate: '',
};

/**
 * All Expenses page providing full search, category/payment/date/range filters,
 * responsive table view, and Edit/Delete actions.
 */
const AllExpenses = ({
  refreshKey,
  onNavigate,
  onEditExpense,
  onDeleteExpense,
  onServerStatusChange,
}) => {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce title search slightly so typing doesn't spam the API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput ? prev : { ...prev, search: searchInput }
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchExpenses(filters);
      setExpenses(response.data || []);
      setTotalAmount(response.totalAmount || 0);
      onServerStatusChange?.('online');
    } catch (err) {
      setError(extractErrorMessage(err));
      if (!err.response) {
        onServerStatusChange?.('offline');
      }
    } finally {
      setLoading(false);
    }
  }, [filters, onServerStatusChange]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses, refreshKey]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    filters.category !== 'All' ||
    filters.paymentMethod !== 'All' ||
    Boolean(filters.date) ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => {
      const next = { ...prev, [name]: value };
      // Exact date and date range are mutually exclusive to avoid confusing filters
      if (name === 'date' && value) {
        next.startDate = '';
        next.endDate = '';
      } else if ((name === 'startDate' || name === 'endDate') && value) {
        next.date = '';
      }
      return next;
    });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Search & Filters Card */}
      <section className="card filters-card" aria-label="Search and filter expenses">
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="filter-search">
              Search Title
            </label>
            <div className="search-input-wrap">
              <SearchIcon size={16} className="search-icon" />
              <input
                id="filter-search"
                type="text"
                className="form-control"
                placeholder="Search by expense title..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-category">
              Category
            </label>
            <select
              id="filter-category"
              name="category"
              className="form-control"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-payment">
              Payment Method
            </label>
            <select
              id="filter-payment"
              name="paymentMethod"
              className="form-control"
              value={filters.paymentMethod}
              onChange={handleFilterChange}
            >
              <option value="All">All Methods</option>
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-date">
              Exact Date
            </label>
            <input
              id="filter-date"
              name="date"
              type="date"
              className="form-control"
              value={filters.date}
              onChange={handleFilterChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-start-date">
              From Date
            </label>
            <input
              id="filter-start-date"
              name="startDate"
              type="date"
              className="form-control"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="filter-end-date">
              To Date
            </label>
            <input
              id="filter-end-date"
              name="endDate"
              type="date"
              className="form-control"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        <div className="filters-footer">
          <div className="filter-summary-text tabular-nums">
            Showing <strong>{expenses.length}</strong>{' '}
            {expenses.length === 1 ? 'expense' : 'expenses'} &bull; Total:{' '}
            <strong>{formatCurrency(totalAmount)}</strong>
          </div>

          <button
            id="clear-filters-btn"
            type="button"
            className="btn btn-secondary"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
          >
            <CloseIcon size={15} />
            Clear All Filters
          </button>
        </div>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <div className="error-banner-left">
            <AlertCircleIcon size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={loadExpenses}>
            Retry
          </button>
        </div>
      )}

      {/* Expenses Table Card */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Expense Records</h2>
            <p className="card-subtitle">Sorted with the newest expenses first</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" aria-hidden="true" />
            <p>Fetching expenses from MongoDB...</p>
          </div>
        ) : (
          <ExpenseTable
            expenses={expenses}
            onEdit={onEditExpense}
            onDelete={onDeleteExpense}
            emptyTitle={
              hasActiveFilters
                ? 'No matching expenses found'
                : 'No expenses recorded yet'
            }
            emptyText={
              hasActiveFilters
                ? 'Try adjusting or clearing your search and filter criteria.'
                : 'Add your first daily expense to see it listed here.'
            }
            emptyActionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Expense'}
            onEmptyAction={
              hasActiveFilters ? handleClearFilters : () => onNavigate('add')
            }
          />
        )}
      </section>
    </div>
  );
};

export default AllExpenses;
