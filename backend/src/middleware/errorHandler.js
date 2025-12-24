class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const errorHandler = (err, _req, res, _next) => {
  const status = err instanceof AppError ? err.status : 500;
  res.status(status).json({
    message: err.message ?? 'Unexpected error',
  });
};

module.exports = { AppError, errorHandler };

