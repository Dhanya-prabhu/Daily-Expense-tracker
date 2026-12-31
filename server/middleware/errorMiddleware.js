/**
 * Middleware for handling requests to routes that do not exist.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized Express error-handling middleware.
 * Converts Mongoose validation errors, invalid ObjectIds, and malformed JSON
 * into clean, consistent JSON responses without exposing sensitive details.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'An unexpected server error occurred.';
  let errors = err.errors && Array.isArray(err.errors) ? err.errors : undefined;

  // Handle invalid JSON payloads sent in the request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload in request body.';
  }

  // Handle invalid MongoDB ObjectId values
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid expense ID format.';
  }

  // Handle Mongoose schema validation failures
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    const fieldMessages = Object.values(err.errors).map((item) => item.message);
    message = fieldMessages[0] || 'Validation failed.';
    errors = fieldMessages;
  }

  // Handle database connectivity issues without exposing connection strings
  if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoNotConnectedError'
  ) {
    statusCode = 503;
    message = 'Database service is currently unavailable. Please try again later.';
  }

  // Never leak raw internal error messages for unexpected 500 errors in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error. Please try again later.';
  }

  const responseBody = {
    success: false,
    message,
  };

  if (errors) {
    responseBody.errors = errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error('Server Error:', err.message);
  }

  res.status(statusCode).json(responseBody);
};

module.exports = {
  notFound,
  errorHandler,
};
