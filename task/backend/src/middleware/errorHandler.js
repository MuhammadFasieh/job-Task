// Very simple centralized error handler for demo purposes

function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
}

module.exports = errorHandler;

