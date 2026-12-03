const express = require('express');
const { body } = require('express-validator');
const {
  getMainAdminSetupStatus,
  setupMainAdmin,
} = require('../controllers/auth/mainAdminSetupController');
const credentialsBodyValidator = require('../middleware/validators/credentialsBodyValidator');
const validateRequest = require('../middleware/validators/validateRequest');

const router = express.Router();

router.get('/status', getMainAdminSetupStatus);
router.post(
  '/',
  [
    body('name').isString().withMessage('Name must be a string.').bail().trim().notEmpty().withMessage('Name is required.').bail().isLength({ max: 100 }).withMessage('Name must be 100 characters or fewer.'),
    body('address').isString().withMessage('Address must be a string.').bail().trim().notEmpty().withMessage('Address is required.').bail().isLength({ max: 300 }).withMessage('Address must be 300 characters or fewer.'),
    body('phone').isString().withMessage('Phone number must be a string.').bail().trim().notEmpty().withMessage('Phone number is required.').bail().isLength({ max: 32 }).withMessage('Phone number is too long.'),
    ...credentialsBodyValidator,
    body('password').isLength({ min: 12, max: 72 }).withMessage('Main Admin password must be between 12 and 72 characters.'),
  ],
  validateRequest,
  setupMainAdmin,
);

module.exports = router;
