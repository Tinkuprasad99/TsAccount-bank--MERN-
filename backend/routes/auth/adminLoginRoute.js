const express = require('express');
const loginController = require('../../controllers/auth/loginController');
const credentialsBodyValidator = require('../../middleware/validators/credentialsBodyValidator');
const validateRequest = require('../../middleware/validators/validateRequest');

const router = express.Router();

router.post(
  '/',
  credentialsBodyValidator,
  validateRequest,
  loginController.forRole('admin'),
);

module.exports = router;
