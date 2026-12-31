import { useState } from 'react';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  getLocalTodayString,
  toDateInputValue,
} from '../utils/constants';

const buildInitialState = (initialData) => {
  if (initialData) {
    return {
      title: initialData.title || '',
      amount: initialData.amount !== undefined ? String(initialData.amount) : '',
      category: initialData.category || '',
      date: toDateInputValue(initialData.date) || getLocalTodayString(),
      paymentMethod: initialData.paymentMethod || 'UPI',
      description: initialData.description || '',
    };
  }

  return {
    title: '',
    amount: '',
    category: '',
    date: getLocalTodayString(),
    paymentMethod: 'UPI',
    description: '',
  };
};

/**
 * Reusable form used for both creating a new expense and editing an existing one.
 * Performs client-side validation before sending data to the backend API.
 */
const ExpenseForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel,
  idPrefix = 'expense',
}) => {
  const [formData, setFormData] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    const title = formData.title.trim();
    if (!title) {
      newErrors.title = 'Expense title is required.';
    } else if (title.length < 2) {
      newErrors.title = 'Expense title must be at least 2 characters.';
    } else if (title.length > 120) {
      newErrors.title = 'Expense title cannot exceed 120 characters.';
    }

    const amountValue = Number(formData.amount);
    if (formData.amount.trim() === '') {
      newErrors.amount = 'Amount is required.';
    } else if (!Number.isFinite(amountValue) || amountValue <= 0) {
      newErrors.amount = 'Amount must be a positive number greater than 0.';
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category.';
    } else if (!CATEGORIES.includes(formData.category)) {
      newErrors.category = 'Selected category is invalid.';
    }

    if (!formData.date) {
      newErrors.date = 'Please select a valid date.';
    } else {
      const parsed = new Date(`${formData.date}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime())) {
        newErrors.date = 'Please enter a valid date.';
      }
    }

    if (!formData.paymentMethod || !PAYMENT_METHODS.includes(formData.paymentMethod)) {
      newErrors.paymentMethod = 'Please select a payment method.';
    }

    if (formData.description.trim().length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    const payload = {
      title: formData.title.trim(),
      amount: Number(formData.amount),
      category: formData.category,
      date: formData.date,
      paymentMethod: formData.paymentMethod,
      description: formData.description.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !initialData) {
      setFormData(buildInitialState(null));
      setErrors({});
    }
  };

  const handleReset = () => {
    setFormData(buildInitialState(initialData));
    setErrors({});
  };

  const effectiveSubmitLabel =
    submitLabel || (initialData ? 'Save Changes' : 'Add Expense');

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-group full-width">
          <label className="form-label" htmlFor={`${idPrefix}-title`}>
            Expense Title <span className="required-star">*</span>
          </label>
          <input
            id={`${idPrefix}-title`}
            name="title"
            type="text"
            className={`form-control ${errors.title ? 'has-error' : ''}`}
            placeholder="e.g., Grocery Shopping, Metro Pass, Electricity Bill"
            value={formData.title}
            onChange={handleChange}
            maxLength={120}
            autoComplete="off"
          />
          {errors.title && (
            <span className="field-error" id={`${idPrefix}-title-error`}>
              {errors.title}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${idPrefix}-amount`}>
            Amount (₹) <span className="required-star">*</span>
          </label>
          <div className="amount-input-wrap">
            <span className="amount-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id={`${idPrefix}-amount`}
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              className={`form-control tabular-nums ${errors.amount ? 'has-error' : ''}`}
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange}
            />
          </div>
          {errors.amount && (
            <span className="field-error" id={`${idPrefix}-amount-error`}>
              {errors.amount}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${idPrefix}-category`}>
            Category <span className="required-star">*</span>
          </label>
          <select
            id={`${idPrefix}-category`}
            name="category"
            className={`form-control ${errors.category ? 'has-error' : ''}`}
            value={formData.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error" id={`${idPrefix}-category-error`}>
              {errors.category}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${idPrefix}-date`}>
            Date <span className="required-star">*</span>
          </label>
          <input
            id={`${idPrefix}-date`}
            name="date"
            type="date"
            className={`form-control ${errors.date ? 'has-error' : ''}`}
            value={formData.date}
            onChange={handleChange}
          />
          {errors.date && (
            <span className="field-error" id={`${idPrefix}-date-error`}>
              {errors.date}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${idPrefix}-payment-method`}>
            Payment Method <span className="required-star">*</span>
          </label>
          <select
            id={`${idPrefix}-payment-method`}
            name="paymentMethod"
            className={`form-control ${errors.paymentMethod ? 'has-error' : ''}`}
            value={formData.paymentMethod}
            onChange={handleChange}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
          {errors.paymentMethod && (
            <span className="field-error" id={`${idPrefix}-payment-method-error`}>
              {errors.paymentMethod}
            </span>
          )}
        </div>

        <div className="form-group full-width">
          <label className="form-label" htmlFor={`${idPrefix}-description`}>
            Description <span className="form-optional">(optional)</span>
          </label>
          <textarea
            id={`${idPrefix}-description`}
            name="description"
            className={`form-control ${errors.description ? 'has-error' : ''}`}
            placeholder="Add any extra note, vendor name, or receipt details..."
            value={formData.description}
            onChange={handleChange}
            maxLength={500}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
            {errors.description ? (
              <span className="field-error">{errors.description}</span>
            ) : (
              <span className="form-helper">Keep notes short and easy to recognize later.</span>
            )}
            <span className="form-helper tabular-nums">{formData.description.length}/500</span>
          </div>
        </div>
      </div>

      <div className="form-actions">
        {onCancel ? (
          <button
            id={`${idPrefix}-cancel-btn`}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        ) : (
          <button
            id={`${idPrefix}-reset-btn`}
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Reset Form
          </button>
        )}

        <button
          id={`${idPrefix}-submit-btn`}
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              Saving...
            </>
          ) : (
            effectiveSubmitLabel
          )}
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;
