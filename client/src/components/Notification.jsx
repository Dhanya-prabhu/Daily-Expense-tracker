import { CheckCircleIcon, AlertCircleIcon, CloseIcon } from './Icons';

/**
 * Floating toast notification banner for success and error feedback.
 */
const Notification = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const isSuccess = notification.type === 'success';

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast ${isSuccess ? 'success' : 'error'}`} id="app-notification">
        <span className="toast-icon">
          {isSuccess ? <CheckCircleIcon size={18} /> : <AlertCircleIcon size={18} />}
        </span>
        <span className="toast-message">{notification.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <CloseIcon size={16} />
        </button>
      </div>
    </div>
  );
};

export default Notification;
