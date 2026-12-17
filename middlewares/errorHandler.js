const errorHandler = (err, req, res, next) => {
  // 1. Zod validation errors
  if (err.name === 'ZodError' && Array.isArray(err.issues)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid request payload',
      errors: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  // 2. Malformed JSON in request body (from express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid JSON payload',
    });
  }

  // 3. Operational errors explicitly thrown with AppError
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // 4. Sequelize validation & unique constraint errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      status: 'error',
      message: 'Resource already exists',
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      status: 'error',
      message: 'Database validation error',
    });
  }

  // 5. Unexpected / programming errors (500)
  console.error('Unhandled Error:', err);

  const response = {
    status: 'error',
    message: 'Internal server error',
  };

  if (process.env.NODE_ENV !== 'production') {
    response.error = err.message;
  }

  return res.status(500).json(response);
};

module.exports = errorHandler;
