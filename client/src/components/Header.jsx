import { MenuIcon, PlusIcon, RefreshIcon } from './Icons';

const PAGE_META = {
  dashboard: {
    title: 'Daily Expense Tracker',
    subtitle: 'Overview of your daily, monthly, and total spending',
  },
  expenses: {
    title: 'All Expenses',
    subtitle: 'Search, filter, edit, and manage all recorded expenses',
  },
  add: {
    title: 'Add Expense',
    subtitle: 'Record a new transaction directly into MongoDB',
  },
  analytics: {
    title: 'Expense Analytics',
    subtitle: 'Category distribution, monthly trends, and spending insights',
  },
};

/**
 * Sticky application header with page title, refresh button, and quick Add Expense action.
 */
const Header = ({ activePage, onOpenMenu, onAddClick, onRefresh, isRefreshing }) => {
  const meta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          id="mobile-menu-btn"
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={20} />
        </button>
        <div>
          <h1 className="header-title">{meta.title}</h1>
          <p className="header-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          id="header-refresh-btn"
          type="button"
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh data from server"
          aria-label="Refresh data"
        >
          <RefreshIcon size={16} />
          <span className="btn-label">Refresh</span>
        </button>

        {activePage !== 'add' && (
          <button
            id="header-add-btn"
            type="button"
            className="btn btn-primary"
            onClick={onAddClick}
          >
            <PlusIcon size={16} />
            <span className="btn-label">Add Expense</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
