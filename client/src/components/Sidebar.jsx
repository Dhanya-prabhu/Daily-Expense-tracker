import {
  WalletIcon,
  DashboardIcon,
  ListIcon,
  PlusCircleIcon,
  ChartIcon,
  CloseIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'expenses', label: 'All Expenses', icon: ListIcon },
  { id: 'add', label: 'Add Expense', icon: PlusCircleIcon },
  { id: 'analytics', label: 'Analytics', icon: ChartIcon },
];

/**
 * Left navigation sidebar with responsive mobile slide-over support.
 */
const Sidebar = ({ activePage, onNavigate, isOpen, onClose, serverStatus }) => {
  const statusConfig = {
    online: { dotClass: 'online', label: 'API & MongoDB Connected' },
    offline: { dotClass: 'offline', label: 'Backend Disconnected' },
    checking: { dotClass: 'checking', label: 'Connecting to Server...' },
  };

  const status = statusConfig[serverStatus] || statusConfig.checking;

  const handleNavClick = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <WalletIcon size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-title">Expense Tracker</span>
            <span className="brand-subtitle">Daily Finance Manager</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Menu</span>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                id={`nav-${id}`}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="connection-status" title="Live backend API connection status">
            <span className={`status-dot ${status.dotClass}`} />
            <span>{status.label}</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
