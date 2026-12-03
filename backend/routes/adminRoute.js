const express = require('express');
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/requireAdmin');
const { body } = require('express-validator');
const { sendAdminSignupInvite } = require('../controllers/adminSignupInviteController');
const validateRequest = require('../middleware/validators/validateRequest');
const {
  listCustomers,
  listTransactions,
  getCustomerDetail,
  createCustomer,
  updateCustomer,
  updateApprovalStatus,
  listManagers,
  updateManager,
  updateManagerActiveStatus,
  updateManagerApproval,
  closeCustomer,
  reopenCustomer,
  transact,
} = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, requireAdmin);
router.post(
  '/admin-invitations',
  body('email').isString().withMessage('Email must be a string.').bail().trim().toLowerCase().isEmail().withMessage('A valid email is required.'),
  validateRequest,
  sendAdminSignupInvite,
);
router.get('/customers', listCustomers);
router.post('/customers', createCustomer);
router.post('/accounts', createCustomer);
router.get('/transactions', listTransactions);
router.get('/managers', listManagers);
router.patch('/managers/:id/approval', updateManagerApproval);
router.patch('/managers/:id', updateManager);
router.patch('/managers/:id/status', updateManagerActiveStatus);
router.get('/customers/:id', getCustomerDetail);
router.patch('/customers/:id/approval', updateApprovalStatus);
router.patch('/customers/:id/reopen', reopenCustomer);
router.patch('/customers/:id', updateCustomer);
router.delete('/customers/:id', closeCustomer);
router.post('/customers/:id/transactions', transact);

module.exports = router;
