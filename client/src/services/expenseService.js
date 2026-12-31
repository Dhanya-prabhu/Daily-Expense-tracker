import axios from 'axios';
import { getLocalTodayString } from '../utils/constants';

// Base URL points to the Express REST API (can be overridden in client/.env)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Reusable Axios instance with consistent headers and a timeout
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Converts Axios errors into clear, beginner-friendly messages for the UI.
 */
export const extractErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please verify the backend server is responding.';
  }
  if (error.request && !error.response) {
    return 'Unable to reach the backend server. Please make sure the server is running on port 5000.';
  }
  return error.message || 'Something went wrong. Please try again.';
};

export const checkServerHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const fetchExpenses = async (filters = {}) => {
  const params = {};

  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.category && filters.category !== 'All') params.category = filters.category;
  if (filters.paymentMethod && filters.paymentMethod !== 'All') {
    params.paymentMethod = filters.paymentMethod;
  }
  if (filters.date) {
    params.date = filters.date;
  } else {
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;
  }

  const response = await api.get('/expenses', { params });
  return response.data;
};

export const fetchExpenseById = async (id) => {
  const response = await api.get(`/expenses/${id}`);
  return response.data;
};

export const createExpense = async (expenseData) => {
  const response = await api.post('/expenses', expenseData);
  return response.data;
};

export const updateExpense = async (id, expenseData) => {
  const response = await api.put(`/expenses/${id}`, expenseData);
  return response.data;
};

export const deleteExpense = async (id) => {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
};

export const fetchDashboardSummary = async () => {
  const today = getLocalTodayString();
  const response = await api.get('/expenses/summary', { params: { today } });
  return response.data;
};

export const fetchAnalytics = async () => {
  const response = await api.get('/expenses/analytics');
  return response.data;
};
