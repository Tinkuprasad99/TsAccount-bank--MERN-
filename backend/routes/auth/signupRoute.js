const express = require('express');
const { body } = require('express-validator');
const signupController = require('../../controllers/auth/signupController');
const adminSignupController = require('../../controllers/auth/adminSignupController');
const credentialsBodyValidator = require('../../middleware/validators/credentialsBodyValidator');
const validateRequest = require('../../middleware/validators/validateRequest');

const router = express.Router();

const signupBodyValidators = (roles = ['manager']) => [
    body('name')
      .isString()
      .withMessage('Name must be a string.')
      .bail()
      .trim()
      .notEmpty()
      .withMessage('Name is required.')
      .bail()
      .isLength({ max: 100 })
      .withMessage('Name must be 100 characters or fewer.'),
    body('phone')
      .optional()
      .isString()
      .withMessage('Phone number must be a string.')
      .bail()
      .isLength({ max: 32 })
      .withMessage('Phone number is too long.'),
    body('address')
      .optional()
      .isString()
      .withMessage('Address must be a string.')
      .bail()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Address must be 300 characters or fewer.'),
    body('role')
      .optional()
      .isIn(roles)
      .withMessage('Choose a supported signup role.'),
    ...credentialsBodyValidator,
];

router.post(
  '/',
  signupBodyValidators(),
  validateRequest,
  signupController,
);

router.post(
  '/admin/confirm',
  [
    ...signupBodyValidators(['admin']),
    body('role')
      .equals('admin')
      .withMessage('Administrator signup requires an invitation.'),
    body('confirmationCode')
      .isString()
      .withMessage('Signup code must be a string.')
      .bail()
      .matches(/^\d{6}$/)
      .withMessage('Enter the six-digit administrator signup code.'),
  ],
  validateRequest,
  adminSignupController,
);

module.exports = router;
