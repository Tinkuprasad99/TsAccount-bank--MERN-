const express = require('express');
const authenticate = require('../middleware/authenticate');
const requireManager = require('../middleware/requireManager');
const loginController = require('../controllers/auth/loginController');
const credentialsBodyValidator = require('../middleware/validators/credentialsBodyValidator');
const validateRequest = require('../middleware/validators/validateRequest');
const {
  listCustomers,
  listTransactions,
  getCustomerDetail,
  createCustomer,
  updateCustomer,
  closeCustomer,
  reopenCustomer,
  transact,
} = require('../controllers/adminController');

const router = express.Router();

router.post('/login', credentialsBodyValidator, validateRequest, loginController.forRole('manager'));
router.use(authenticate, requireManager);
router.get('/customers', listCustomers);
router.post('/customers', createCustomer);
router.get('/transactions', listTransactions);
router.get('/customers/:id', getCustomerDetail);
router.patch('/customers/:id/reopen', reopenCustomer);
router.patch('/customers/:id', updateCustomer);
router.delete('/customers/:id', closeCustomer);
router.post('/customers/:id/transactions', transact);

module.exports = router;
