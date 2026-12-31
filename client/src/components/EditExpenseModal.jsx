import ExpenseForm from './ExpenseForm';
import { CloseIcon } from './Icons';

/**
 * Modal dialog wrapping ExpenseForm so users can edit any expense inline
 * from either the Dashboard or All Expenses table.
 */
const EditExpenseModal = ({ expense, isSubmitting, onSubmit, onClose }) => {
  if (!expense) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div className="modal-card wide">
        <div className="modal-header">
          <div>
            <h2 id="edit-modal-title" className="modal-title">
              Edit Expense
            </h2>
            <p className="card-subtitle">
              Update expense details and save your changes to MongoDB.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close edit dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <ExpenseForm
          key={expense._id}
          initialData={expense}
          onSubmit={onSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
          submitLabel="Update Expense"
          idPrefix="edit-expense"
        />
      </div>
    </div>
  );
};

export default EditExpenseModal;
