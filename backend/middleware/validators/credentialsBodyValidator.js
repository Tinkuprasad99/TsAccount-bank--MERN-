const { body } = require('express-validator');

const credentialsBodyValidator = [
  body('email')
    .isString()
    .withMessage('Email must be a string.')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('A valid email is required.'),
  body('password')
    .isString()
    .withMessage('Password must be a string.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters.'),
];

module.exports = credentialsBodyValidator;