import ExpenseForm from '../components/ExpenseForm';

/**
 * Add Expense page hosting the validated ExpenseForm alongside concise tips.
 */
const AddExpense = ({ onCreateExpense, isSubmitting }) => {
  return (
    <div className="form-page-layout">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Record a New Expense</h2>
            <p className="card-subtitle">
              Fill in the details below. Fields marked with * are mandatory.
            </p>
          </div>
        </div>

        <ExpenseForm
          onSubmit={onCreateExpense}
          isSubmitting={isSubmitting}
          submitLabel="Add Expense"
          idPrefix="add-expense"
        />
      </section>

      <aside className="card" aria-label="Quick tips">
        <div className="card-header">
          <div>
            <h2 className="card-title">Quick Tips</h2>
            <p className="card-subtitle">Keep your expense log clean and useful</p>
          </div>
        </div>

        <ul className="tips-list">
          <li>
            <span className="tips-bullet">1</span>
            <span>Use clear titles like &ldquo;Metro Recharge&rdquo; or &ldquo;Weekly Groceries&rdquo; so search finds them easily.</span>
          </li>
          <li>
            <span className="tips-bullet">2</span>
            <span>Choose the closest category so your dashboard and analytics charts reflect real habits.</span>
          </li>
          <li>
            <span className="tips-bullet">3</span>
            <span>Every amount must be greater than ₹0. Decimals (like ₹125.50) are supported.</span>
          </li>
          <li>
            <span className="tips-bullet">4</span>
            <span>After saving, your record is persisted in MongoDB and all dashboard totals update automatically.</span>
          </li>
        </ul>
      </aside>
    </div>
  );
};

export default AddExpense;
