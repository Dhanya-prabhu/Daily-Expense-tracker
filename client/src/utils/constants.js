/* =========================================================================
   Daily Expense Tracker — Shared Constants & Formatting Helpers
   ========================================================================= */

export const CATEGORIES = [
  'Food',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Education',
  'Bills & Utilities',
  'Other',
];

export const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Debit Card',
  'Credit Card',
  'Net Banking',
];

// Soft, harmonious palette for charts and category badges
export const CATEGORY_COLORS = {
  Food: { color: '#4F46E5', bg: '#EEF2FF', text: '#3730A3' },
  Transportation: { color: '#0284C7', bg: '#E0F2FE', text: '#075985' },
  Shopping: { color: '#7C3AED', bg: '#F3E8FF', text: '#5B21B6' },
  Entertainment: { color: '#DB2777', bg: '#FCE7F3', text: '#9D174D' },
  Healthcare: { color: '#059669', bg: '#D1FAE5', text: '#065F46' },
  Education: { color: '#D97706', bg: '#FEF3C7', text: '#92400E' },
  'Bills & Utilities': { color: '#475569', bg: '#F1F5F9', text: '#334155' },
  Other: { color: '#64748B', bg: '#F8FAFC', text: '#475569' },
};

export const getCategoryMeta = (category) =>
  CATEGORY_COLORS[category] || { color: '#64748B', bg: '#F1F5F9', text: '#334155' };

/**
 * Formats numbers using Indian Rupee notation (e.g., ₹1,25,000.00).
 */
export const formatCurrency = (amount) => {
  const num = Number(amount);
  const safeNum = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: safeNum % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safeNum);
};

/**
 * Formats a MongoDB ISO date string (stored at UTC midnight) cleanly without timezone drift.
 * Example: "2026-12-30T00:00:00.000Z" -> "30 Dec 2026"
 */
export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

/**
 * Converts a MongoDB ISO date string into YYYY-MM-DD for <input type="date" />.
 */
export const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

/**
 * Returns the user's current local calendar date as YYYY-MM-DD.
 * Used as the default date in Add Expense and for accurate "Today's Expenses" queries.
 */
export const getLocalTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
