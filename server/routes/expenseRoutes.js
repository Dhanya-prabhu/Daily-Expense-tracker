const express = require('express');
const {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  getExpenseAnalytics,
} = require('../controllers/expenseController');

const router = express.Router();

// IMPORTANT: Define static routes (/summary, /analytics) BEFORE dynamic /:id routes
// so Express does not treat "summary" or "analytics" as an expense ID.
router.get('/summary', getExpenseSummary);
router.get('/analytics', getExpenseAnalytics);

// Standard REST CRUD routes
router.route('/')
  .post(createExpense)
  .get(getExpenses);

router.route('/:id')
  .get(getExpenseById)
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;
