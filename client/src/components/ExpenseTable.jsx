import { formatCurrency, formatDate, getCategoryMeta } from '../utils/constants';
import { EditIcon, TrashIcon, ReceiptIcon, PlusIcon } from './Icons';

/**
 * Responsive table showing expense records with category badges, ₹ formatting,
 * and working Edit/Delete actions.
 */
const ExpenseTable = ({
  expenses,
  onEdit,
  onDelete,
  emptyTitle = 'No expenses recorded yet',
  emptyText = 'Add your first daily expense to start tracking where your money goes.',
  emptyActionLabel = 'Add Expense',
  onEmptyAction,
  compact = false,
}) => {
  if (!expenses || expenses.length === 0) {
    return (
      <div className="empty-state" id="expenses-empty-state">
        <div className="empty-icon-wrap">
          <ReceiptIcon size={24} />
        </div>
        <h3 className="empty-title">{emptyTitle}</h3>
        <p className="empty-text">{emptyText}</p>
        {onEmptyAction && (
          <button type="button" className="btn btn-primary" onClick={onEmptyAction}>
            <PlusIcon size={16} />
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table
        className={`expense-table ${compact ? 'compact' : ''}`}
        aria-label="Expenses list"
      >
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            {!compact && <th>Date</th>}
            {!compact && <th>Payment</th>}
            {!compact && <th>Description</th>}
            <th className="th-right">Amount</th>
            <th className="th-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const meta = getCategoryMeta(expense.category);
            return (
              <tr key={expense._id} id={`expense-row-${expense._id}`}>
                <td>
                  <div className="cell-title">{expense.title}</div>
                  {compact && (
                    <div className="cell-submeta tabular-nums">
                      {formatDate(expense.date)} &bull; {expense.paymentMethod}
                    </div>
                  )}
                </td>
                <td>
                  <span
                    className="category-badge"
                    style={{ backgroundColor: meta.bg, color: meta.text }}
                  >
                    <span
                      className="category-dot"
                      style={{ backgroundColor: meta.color }}
                    />
                    {expense.category}
                  </span>
                </td>
                {!compact && (
                  <td className="tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                    {formatDate(expense.date)}
                  </td>
                )}
                {!compact && (
                  <td>
                    <span className="payment-pill">{expense.paymentMethod}</span>
                  </td>
                )}
                {!compact && (
                  <td
                    className="cell-description"
                    title={expense.description || 'No description'}
                  >
                    {expense.description || '—'}
                  </td>
                )}
                <td className="cell-amount tabular-nums">
                  {formatCurrency(expense.amount)}
                </td>
                <td>
                  <div className="cell-actions">
                    <button
                      type="button"
                      className="icon-btn edit"
                      onClick={() => onEdit(expense)}
                      title="Edit expense"
                      aria-label={`Edit ${expense.title}`}
                    >
                      <EditIcon size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn delete"
                      onClick={() => onDelete(expense)}
                      title="Delete expense"
                      aria-label={`Delete ${expense.title}`}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ExpenseTable;
