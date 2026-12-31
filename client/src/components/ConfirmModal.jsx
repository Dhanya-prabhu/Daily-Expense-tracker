import { formatCurrency, formatDate } from '../utils/constants';
import { CloseIcon } from './Icons';

/**
 * Confirmation dialog displayed before deleting an expense record.
 */
const ConfirmModal = ({ expense, isDeleting, onConfirm, onCancel }) => {
  if (!expense) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="delete-modal-title" className="modal-title">
            Delete Expense?
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close confirmation dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <p className="modal-description">
          This action will permanently remove the following expense record from MongoDB.
        </p>

        <div className="modal-highlight">
          <div>
            <div className="modal-highlight-title">{expense.title}</div>
            <div className="modal-highlight-meta">
              {expense.category} &bull; {formatDate(expense.date)}
            </div>
          </div>
          <div className="modal-highlight-amount tabular-nums">
            {formatCurrency(expense.amount)}
          </div>
        </div>

        <div className="modal-actions">
          <button
            id="cancel-delete-btn"
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            id="confirm-delete-btn"
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              'Delete Expense'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
