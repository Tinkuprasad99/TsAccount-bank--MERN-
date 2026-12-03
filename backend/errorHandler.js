const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(JSON.stringify({
    level: 'error',
    event: 'request_failed',
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    error: {
      name: error.name || 'Error',
      message: error.message || String(error),
      stack: error.stack,
    },
  }));
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;

  const response = {
    message:
      status === 500
        ? 'Internal server error.'
        : error.code === 'VALIDATION_ERROR'
          ? error.message
          : 'Invalid request body.',
  };

  if (status !== 500 && error.code === 'VALIDATION_ERROR') {
    response.errors = error.errors;
  }

  return res.status(status).json(response);
};

module.exports = errorHandler;
