function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode === 500
    ? "Error interno del servidor"
    : err.message;

  return res.status(statusCode).json({
    error: message
  });
}

module.exports = errorHandler;
