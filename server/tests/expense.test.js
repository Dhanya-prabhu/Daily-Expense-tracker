require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const { Expense } = require('../models/Expense');

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/daily_expense_tracker_test';

beforeAll(async () => {
  await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
});

beforeEach(async () => {
  // Start every test with a clean collection so assertions are deterministic
  await Expense.deleteMany({});
});

afterAll(async () => {
  await Expense.deleteMany({});
  await mongoose.connection.close();
});

const sampleExpense = {
  title: 'Metro Card Recharge',
  amount: 500,
  category: 'Transportation',
  date: '2026-12-30',
  paymentMethod: 'UPI',
  description: 'Monthly commute recharge',
};

describe('Daily Expense Tracker REST API', () => {
  test('GET /api/health returns healthy status and connected database', async () => {
    const res = await request(app).get('/api/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  test('POST /api/expenses creates a valid expense and persists it in MongoDB', async () => {
    const res = await request(app).post('/api/expenses').send(sampleExpense);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data._id).toBeDefined();
    expect(res.body.data.title).toBe(sampleExpense.title);
    expect(res.body.data.amount).toBe(500);
    expect(res.body.data.category).toBe('Transportation');
    expect(res.body.data.paymentMethod).toBe('UPI');
    expect(res.body.data.createdAt).toBeDefined();
    expect(res.body.data.updatedAt).toBeDefined();

    const dbCount = await Expense.countDocuments();
    expect(dbCount).toBe(1);
  });

  test('POST /api/expenses rejects empty, negative amount, invalid category, and invalid date', async () => {
    const emptyRes = await request(app).post('/api/expenses').send({});
    expect(emptyRes.statusCode).toBe(400);
    expect(emptyRes.body.success).toBe(false);
    expect(Array.isArray(emptyRes.body.errors)).toBe(true);

    const negativeRes = await request(app)
      .post('/api/expenses')
      .send({ ...sampleExpense, amount: -250 });
    expect(negativeRes.statusCode).toBe(400);
    expect(negativeRes.body.message).toMatch(/positive number/i);

    const zeroRes = await request(app)
      .post('/api/expenses')
      .send({ ...sampleExpense, amount: 0 });
    expect(zeroRes.statusCode).toBe(400);

    const invalidCategoryRes = await request(app)
      .post('/api/expenses')
      .send({ ...sampleExpense, category: 'Gambling' });
    expect(invalidCategoryRes.statusCode).toBe(400);

    const invalidDateRes = await request(app)
      .post('/api/expenses')
      .send({ ...sampleExpense, date: '2026-02-31' });
    expect(invalidDateRes.statusCode).toBe(400);
    expect(invalidDateRes.body.message).toMatch(/valid date/i);
  });

  test('GET /api/expenses returns empty list cleanly when no records exist', async () => {
    const res = await request(app).get('/api/expenses');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(0);
    expect(res.body.totalAmount).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  test('GET /api/expenses returns newest expenses first and supports search/filters', async () => {
    await Expense.insertMany([
      {
        title: 'Masala Dosa Breakfast',
        amount: 120,
        category: 'Food',
        date: new Date('2026-12-30T00:00:00.000Z'),
        paymentMethod: 'UPI',
        description: 'Cafe near office',
      },
      {
        title: 'Electricity Bill (Dec)',
        amount: 1850,
        category: 'Bills & Utilities',
        date: new Date('2026-12-15T00:00:00.000Z'),
        paymentMethod: 'Net Banking',
      },
      {
        title: 'JavaScript Book',
        amount: 650,
        category: 'Education',
        date: new Date('2026-11-20T00:00:00.000Z'),
        paymentMethod: 'Credit Card',
      },
    ]);

    // Default newest first
    const allRes = await request(app).get('/api/expenses');
    expect(allRes.statusCode).toBe(200);
    expect(allRes.body.count).toBe(3);
    expect(allRes.body.data[0].title).toBe('Masala Dosa Breakfast');
    expect(allRes.body.data[2].title).toBe('JavaScript Book');

    // Search with regex special characters handled safely
    const searchRes = await request(app).get('/api/expenses?search=(Dec)');
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body.count).toBe(1);
    expect(searchRes.body.data[0].title).toBe('Electricity Bill (Dec)');

    // Filter by category
    const categoryRes = await request(app).get('/api/expenses?category=Food');
    expect(categoryRes.statusCode).toBe(200);
    expect(categoryRes.body.count).toBe(1);
    expect(categoryRes.body.totalAmount).toBe(120);

    // Filter by payment method
    const paymentRes = await request(app).get('/api/expenses?paymentMethod=Credit Card');
    expect(paymentRes.statusCode).toBe(200);
    expect(paymentRes.body.count).toBe(1);
    expect(paymentRes.body.data[0].title).toBe('JavaScript Book');

    // Filter by exact date
    const exactDateRes = await request(app).get('/api/expenses?date=2026-12-15');
    expect(exactDateRes.statusCode).toBe(200);
    expect(exactDateRes.body.count).toBe(1);
    expect(exactDateRes.body.data[0].title).toBe('Electricity Bill (Dec)');

    // Filter by date range
    const rangeRes = await request(app).get('/api/expenses?startDate=2026-12-01&endDate=2026-12-30');
    expect(rangeRes.statusCode).toBe(200);
    expect(rangeRes.body.count).toBe(2);
    expect(rangeRes.body.totalAmount).toBe(1970);

    // Invalid date range returns 400
    const badRangeRes = await request(app).get('/api/expenses?startDate=2026-12-31&endDate=2026-12-01');
    expect(badRangeRes.statusCode).toBe(400);
  });

  test('GET /api/expenses/:id fetches a record and handles invalid/missing IDs', async () => {
    const created = await Expense.create({
      ...sampleExpense,
      date: new Date('2026-12-30T00:00:00.000Z'),
    });

    const foundRes = await request(app).get(`/api/expenses/${created._id}`);
    expect(foundRes.statusCode).toBe(200);
    expect(foundRes.body.data.title).toBe(sampleExpense.title);

    const invalidIdRes = await request(app).get('/api/expenses/not-a-valid-id');
    expect(invalidIdRes.statusCode).toBe(400);
    expect(invalidIdRes.body.message).toMatch(/invalid expense id/i);

    const missingId = new mongoose.Types.ObjectId();
    const notFoundRes = await request(app).get(`/api/expenses/${missingId}`);
    expect(notFoundRes.statusCode).toBe(404);
    expect(notFoundRes.body.message).toMatch(/not found/i);
  });

  test('PUT /api/expenses/:id updates an existing expense and validates changes', async () => {
    const created = await Expense.create({
      ...sampleExpense,
      date: new Date('2026-12-30T00:00:00.000Z'),
    });

    const updateRes = await request(app)
      .put(`/api/expenses/${created._id}`)
      .send({
        title: 'Metro Pass Renewal',
        amount: 750.5,
        category: 'Transportation',
        date: '2026-12-29',
        paymentMethod: 'Debit Card',
        description: 'Updated amount',
      });

    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.title).toBe('Metro Pass Renewal');
    expect(updateRes.body.data.amount).toBe(750.5);
    expect(updateRes.body.data.paymentMethod).toBe('Debit Card');

    const badUpdateRes = await request(app)
      .put(`/api/expenses/${created._id}`)
      .send({ ...sampleExpense, amount: -10 });
    expect(badUpdateRes.statusCode).toBe(400);
  });

  test('DELETE /api/expenses/:id removes the record from MongoDB', async () => {
    const created = await Expense.create({
      ...sampleExpense,
      date: new Date('2026-12-30T00:00:00.000Z'),
    });

    const deleteRes = await request(app).delete(`/api/expenses/${created._id}`);
    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    const remaining = await Expense.findById(created._id);
    expect(remaining).toBeNull();

    const repeatDeleteRes = await request(app).delete(`/api/expenses/${created._id}`);
    expect(repeatDeleteRes.statusCode).toBe(404);
  });

  test('GET /api/expenses/summary calculates accurate dashboard statistics', async () => {
    await Expense.insertMany([
      {
        title: 'Lunch',
        amount: 300,
        category: 'Food',
        date: new Date('2026-12-30T00:00:00.000Z'),
        paymentMethod: 'UPI',
      },
      {
        title: 'Cab',
        amount: 200,
        category: 'Transportation',
        date: new Date('2026-12-30T00:00:00.000Z'),
        paymentMethod: 'Cash',
      },
      {
        title: 'Grocery',
        amount: 1000,
        category: 'Food',
        date: new Date('2026-12-10T00:00:00.000Z'),
        paymentMethod: 'Debit Card',
      },
      {
        title: 'Old Movie Ticket',
        amount: 400,
        category: 'Entertainment',
        date: new Date('2026-11-15T00:00:00.000Z'),
        paymentMethod: 'Credit Card',
      },
    ]);

    const res = await request(app).get('/api/expenses/summary?today=2026-12-30');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalExpenses).toBe(1900);
    expect(res.body.data.todayExpenses).toBe(500);
    expect(res.body.data.monthExpenses).toBe(1500);
    expect(res.body.data.totalTransactions).toBe(4);
    expect(res.body.data.categoryBreakdown[0].category).toBe('Food');
    expect(res.body.data.categoryBreakdown[0].total).toBe(1300);
    expect(res.body.data.recentExpenses.length).toBe(4);
  });

  test('GET /api/expenses/analytics computes category, monthly, and highest spending insights', async () => {
    await Expense.insertMany([
      {
        title: 'Dinner',
        amount: 800,
        category: 'Food',
        date: new Date('2026-12-28T00:00:00.000Z'),
        paymentMethod: 'UPI',
      },
      {
        title: 'Rent Utility',
        amount: 1200,
        category: 'Bills & Utilities',
        date: new Date('2026-11-05T00:00:00.000Z'),
        paymentMethod: 'Net Banking',
      },
      {
        title: 'Snacks',
        amount: 200,
        category: 'Food',
        date: new Date('2026-12-29T00:00:00.000Z'),
        paymentMethod: 'Cash',
      },
    ]);

    const res = await request(app).get('/api/expenses/analytics');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.totalExpenses).toBe(2200);
    expect(res.body.data.totalTransactions).toBe(3);
    expect(res.body.data.highestCategory.category).toBe('Bills & Utilities');
    expect(res.body.data.highestCategory.total).toBe(1200);
    expect(res.body.data.monthlySummary).toEqual([
      { month: '2026-11', label: 'Nov 2026', total: 1200, count: 1 },
      { month: '2026-12', label: 'Dec 2026', total: 1000, count: 2 },
    ]);
  });

  test('Unknown route returns consistent 404 JSON response', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
