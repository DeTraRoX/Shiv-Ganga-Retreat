export const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.message);
  } else {
    console.error(`[${new Date().toISOString()}] ${err.statusCode || 500}: ${err.message}`);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ success: false, message: `Duplicate ${field} value` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid resource ID' });
  }

  const statusCode = err.statusCode || 500;
  const isOperational = err instanceof AppError || statusCode < 500;
  const message =
    isOperational || process.env.NODE_ENV !== 'production'
      ? err.message || 'Request failed'
      : 'Something went wrong. Please try again.';

  res.status(statusCode).json({ success: false, message });
};

export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}
