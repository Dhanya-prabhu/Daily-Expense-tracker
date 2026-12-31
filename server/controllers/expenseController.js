const mongoose = require('mongoose');
const { Expense, CATEGORIES, PAYMENT_METHODS } = require('../models/Expense');

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Rounds currency totals to 2 decimal places to avoid floating-point artifacts.
 */
const roundCurrency = (value) => Math.round((Number(value) || 0) * 100) / 100;

/**
 * Escapes regex metacharacters so user search text is treated as a literal string.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Parses a YYYY-MM-DD string (or ISO date string) into a valid UTC midnight Date.
 * Rejects impossible calendar dates such as 2026-02-31.
 */
const parseValidDate = (input) => {
  if (!input) return null;

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (DATE_ONLY_REGEX.test(trimmed)) {
      const [year, month, day] = trimmed.split('-').map(Number);
      const parsed = new Date(Date.UTC(year, month - 1, day));
      // Verify JavaScript did not roll over an invalid calendar date
      if (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
      ) {
        return parsed;
      }
      return null;
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed;
  }

  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return input;
  }

  return null;
};

/**
 * Returns [startOfDay, startOfNextDay) in UTC for a valid Date object.
 */
const getUtcDayRange = (dateObj) => {
  const start = new Date(Date.UTC(
    dateObj.getUTCFullYear(),
    dateObj.getUTCMonth(),
    dateObj.getUTCDate()
  ));
  const end = new Date(Date.UTC(
    dateObj.getUTCFullYear(),
    dateObj.getUTCMonth(),
    dateObj.getUTCDate() + 1
  ));
  return { start, end };
};

/**
 * Returns [startOfMonth, startOfNextMonth) in UTC for a valid Date object.
 */
const getUtcMonthRange = (dateObj) => {
  const start = new Date(Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth(), 1));
  const end = new Date(Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth() + 1, 1));
  return { start, end };
};

/**
 * Validates and normalizes request body fields for creating or updating an expense.
 */
const validateExpensePayload = (body) => {
  const errors = [];
  const data = {};

  if (!body || typeof body !== 'object') {
    return { errors: ['Request body is required.'], data: null };
  }

  // Title validation
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    errors.push('Expense title is required.');
  } else if (title.length < 2) {
    errors.push('Expense title must be at least 2 characters long.');
  } else if (title.length > 120) {
    errors.push('Expense title cannot exceed 120 characters.');
  } else {
    data.title = title;
  }

  // Amount validation
  const rawAmount = body.amount;
  const amount = typeof rawAmount === 'string' ? Number(rawAmount.trim()) : Number(rawAmount);
  if (rawAmount === undefined || rawAmount === null || String(rawAmount).trim() === '') {
    errors.push('Amount is required.');
  } else if (!Number.isFinite(amount) || amount <= 0) {
    errors.push('Amount must be a positive number greater than 0.');
  } else {
    data.amount = roundCurrency(amount);
  }

  // Category validation
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  if (!category) {
    errors.push('Category is required.');
  } else if (!CATEGORIES.includes(category)) {
    errors.push(`Invalid category. Must be one of: ${CATEGORIES.join(', ')}.`);
  } else {
    data.category = category;
  }

  // Date validation
  const parsedDate = parseValidDate(body.date);
  if (!body.date) {
    errors.push('Date is required.');
  } else if (!parsedDate) {
    errors.push('Please provide a valid date (YYYY-MM-DD).');
  } else {
    data.date = parsedDate;
  }

  // Payment method validation
  const paymentMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod.trim() : '';
  if (!paymentMethod) {
    errors.push('Payment method is required.');
  } else if (!PAYMENT_METHODS.includes(paymentMethod)) {
    errors.push(`Invalid payment method. Must be one of: ${PAYMENT_METHODS.join(', ')}.`);
  } else {
    data.paymentMethod = paymentMethod;
  }

  // Optional description validation
  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      errors.push('Description must be text.');
    } else if (body.description.trim().length > 500) {
      errors.push('Description cannot exceed 500 characters.');
    } else {
      data.description = body.description.trim();
    }
  } else {
    data.description = '';
  }

  return { errors, data };
};

/**
 * Helper to create a structured HTTP error passed to errorHandler middleware.
 */
const createHttpError = (statusCode, message, errors) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

/**
 * @desc    Create a new expense
 * @route   POST /api/expenses
 */
const createExpense = async (req, res, next) => {
  try {
    const { errors, data } = validateExpensePayload(req.body);
    if (errors.length > 0) {
      return next(createHttpError(400, errors[0], errors));
    }

    const expense = await Expense.create(data);

    return res.status(201).json({
      success: true,
      message: 'Expense added successfully.',
      data: expense,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all expenses with optional search and filters (newest first)
 * @route   GET /api/expenses
 * @query   search, category, paymentMethod, date, startDate, endDate
 */
const getExpenses = async (req, res, next) => {
  try {
    const { search, category, paymentMethod, date, startDate, endDate } = req.query;
    const filter = {};

    if (search && typeof search === 'string' && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (category && category !== 'All') {
      if (!CATEGORIES.includes(category)) {
        return next(createHttpError(400, 'Invalid category filter.'));
      }
      filter.category = category;
    }

    if (paymentMethod && paymentMethod !== 'All') {
      if (!PAYMENT_METHODS.includes(paymentMethod)) {
        return next(createHttpError(400, 'Invalid payment method filter.'));
      }
      filter.paymentMethod = paymentMethod;
    }

    // Exact date filter takes priority over range filter if provided
    if (date) {
      const parsedDate = parseValidDate(date);
      if (!parsedDate) {
        return next(createHttpError(400, 'Invalid date filter. Use YYYY-MM-DD format.'));
      }
      const { start, end } = getUtcDayRange(parsedDate);
      filter.date = { $gte: start, $lt: end };
    } else if (startDate || endDate) {
      const dateQuery = {};
      let parsedStart = null;
      let parsedEnd = null;

      if (startDate) {
        parsedStart = parseValidDate(startDate);
        if (!parsedStart) {
          return next(createHttpError(400, 'Invalid start date filter. Use YYYY-MM-DD format.'));
        }
        dateQuery.$gte = getUtcDayRange(parsedStart).start;
      }

      if (endDate) {
        parsedEnd = parseValidDate(endDate);
        if (!parsedEnd) {
          return next(createHttpError(400, 'Invalid end date filter. Use YYYY-MM-DD format.'));
        }
        dateQuery.$lt = getUtcDayRange(parsedEnd).end;
      }

      if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
        return next(createHttpError(400, 'Start date cannot be after end date.'));
      }

      filter.date = dateQuery;
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    const filteredTotal = roundCurrency(
      expenses.reduce((sum, item) => sum + (item.amount || 0), 0)
    );

    return res.status(200).json({
      success: true,
      count: expenses.length,
      totalAmount: filteredTotal,
      data: expenses,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get a single expense by MongoDB ObjectId
 * @route   GET /api/expenses/:id
 */
const getExpenseById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid expense ID format.'));
    }

    const expense = await Expense.findById(id);
    if (!expense) {
      return next(createHttpError(404, 'Expense not found.'));
    }

    return res.status(200).json({
      success: true,
      data: expense,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update an existing expense by ID
 * @route   PUT /api/expenses/:id
 */
const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid expense ID format.'));
    }

    const { errors, data } = validateExpensePayload(req.body);
    if (errors.length > 0) {
      return next(createHttpError(400, errors[0], errors));
    }

    const updatedExpense = await Expense.findByIdAndUpdate(id, data, {
      new: true, // Return the updated document
      runValidators: true, // Re-run Mongoose schema validators on update
    });

    if (!updatedExpense) {
      return next(createHttpError(404, 'Expense not found.'));
    }

    return res.status(200).json({
      success: true,
      message: 'Expense updated successfully.',
      data: updatedExpense,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete an expense by ID
 * @route   DELETE /api/expenses/:id
 */
const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid expense ID format.'));
    }

    const deletedExpense = await Expense.findByIdAndDelete(id);
    if (!deletedExpense) {
      return next(createHttpError(404, 'Expense not found.'));
    }

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully.',
      data: deletedExpense,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get dashboard summary statistics using MongoDB aggregation
 * @route   GET /api/expenses/summary
 * @query   today (optional YYYY-MM-DD from client local clock)
 */
const getExpenseSummary = async (req, res, next) => {
  try {
    // Allow client to send its local calendar date (YYYY-MM-DD) so "Today" matches the user's timezone
    const referenceDate = req.query.today ? parseValidDate(req.query.today) : new Date();
    if (!referenceDate) {
      return next(createHttpError(400, 'Invalid today parameter. Use YYYY-MM-DD format.'));
    }

    const todayRange = getUtcDayRange(referenceDate);
    const monthRange = getUtcMonthRange(referenceDate);

    // Run parallel MongoDB aggregations for fast, accurate dashboard figures
    const [overallAgg, todayAgg, monthAgg, categoryAgg, recentExpenses] = await Promise.all([
      Expense.aggregate([
        {
          $group: {
            _id: null,
            totalExpenses: { $sum: '$amount' },
            totalTransactions: { $sum: 1 },
          },
        },
      ]),
      Expense.aggregate([
        { $match: { date: { $gte: todayRange.start, $lt: todayRange.end } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        { $match: { date: { $gte: monthRange.start, $lt: monthRange.end } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Expense.aggregate([
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Expense.find().sort({ date: -1, createdAt: -1 }).limit(5),
    ]);

    const totalExpenses = roundCurrency(overallAgg[0]?.totalExpenses || 0);
    const totalTransactions = overallAgg[0]?.totalTransactions || 0;
    const todayExpenses = roundCurrency(todayAgg[0]?.total || 0);
    const monthExpenses = roundCurrency(monthAgg[0]?.total || 0);

    const categoryBreakdown = categoryAgg.map((item) => ({
      category: item._id,
      total: roundCurrency(item.total),
      count: item.count,
      percentage: totalExpenses > 0 ? roundCurrency((item.total / totalExpenses) * 100) : 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalExpenses,
        todayExpenses,
        monthExpenses,
        totalTransactions,
        todayTransactions: todayAgg[0]?.count || 0,
        monthTransactions: monthAgg[0]?.count || 0,
        categoryBreakdown,
        recentExpenses,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get detailed expense analytics (category distribution, monthly summary, highest category)
 * @route   GET /api/expenses/analytics
 */
const getExpenseAnalytics = async (req, res, next) => {
  try {
    const [overallAgg, categoryAgg, monthlyAgg, paymentAgg] = await Promise.all([
      Expense.aggregate([
        {
          $group: {
            _id: null,
            totalExpenses: { $sum: '$amount' },
            totalTransactions: { $sum: 1 },
          },
        },
      ]),
      Expense.aggregate([
        {
          $group: {
            _id: '$category',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      Expense.aggregate([
        {
          $group: {
            _id: {
              year: { $year: { date: '$date', timezone: 'UTC' } },
              month: { $month: { date: '$date', timezone: 'UTC' } },
            },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Expense.aggregate([
        {
          $group: {
            _id: '$paymentMethod',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

    const totalExpenses = roundCurrency(overallAgg[0]?.totalExpenses || 0);
    const totalTransactions = overallAgg[0]?.totalTransactions || 0;
    const averageExpense = totalTransactions > 0 ? roundCurrency(totalExpenses / totalTransactions) : 0;

    const categoryBreakdown = categoryAgg.map((item) => ({
      category: item._id,
      total: roundCurrency(item.total),
      count: item.count,
      percentage: totalExpenses > 0 ? roundCurrency((item.total / totalExpenses) * 100) : 0,
    }));

    const highestCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0] : null;

    const monthlySummary = monthlyAgg.map((item) => {
      const monthStr = String(item._id.month).padStart(2, '0');
      const monthName = MONTH_NAMES[item._id.month - 1] || monthStr;
      return {
        month: `${item._id.year}-${monthStr}`,
        label: `${monthName} ${item._id.year}`,
        total: roundCurrency(item.total),
        count: item.count,
      };
    });

    const paymentMethodBreakdown = paymentAgg.map((item) => ({
      paymentMethod: item._id,
      total: roundCurrency(item.total),
      count: item.count,
      percentage: totalExpenses > 0 ? roundCurrency((item.total / totalExpenses) * 100) : 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalExpenses,
        totalTransactions,
        averageExpense,
        highestCategory,
        categoryBreakdown,
        monthlySummary,
        paymentMethodBreakdown,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  getExpenseAnalytics,
};
