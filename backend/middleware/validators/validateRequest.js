const { validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const error = new Error('Invalid request.');
  error.status = 400;
  error.code = 'VALIDATION_ERROR';
  error.errors = result
    .array({ onlyFirstError: true })
    .map(({ path, msg }) => ({ field: path, message: msg }));

  return next(error);
};

module.exports = validateRequest;
