const mongoose = require('mongoose');

// Allowed categories and payment methods shared between schema validation and controllers
const CATEGORIES = [
  'Food',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Education',
  'Bills & Utilities',
  'Other',
];

const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Debit Card',
  'Credit Card',
  'Net Banking',
];

/**
 * Mongoose schema for a single Expense document stored in MongoDB.
 * Every record automatically gets a unique _id (ObjectId), createdAt, and updatedAt.
 */
const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Expense title is required.'],
      trim: true,
      minlength: [2, 'Expense title must be at least 2 characters long.'],
      maxlength: [120, 'Expense title cannot exceed 120 characters.'],
    },
    amount: {
      type: Number,
      required: [true, 'Expense amount is required.'],
      validate: {
        validator: (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
        message: 'Amount must be a positive number greater than 0.',
      },
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      enum: {
        values: CATEGORIES,
        message: 'Please select a valid category.',
      },
    },
    date: {
      type: Date,
      required: [true, 'Date is required.'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required.'],
      enum: {
        values: PAYMENT_METHODS,
        message: 'Please select a valid payment method.',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters.'],
      default: '',
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt fields
  }
);

// Helpful indexes for common queries (sorting newest first and filtering by category/date)
expenseSchema.index({ date: -1, createdAt: -1 });
expenseSchema.index({ category: 1 });
expenseSchema.index({ paymentMethod: 1 });

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = {
  Expense,
  CATEGORIES,
  PAYMENT_METHODS,
};
