const express = require('express');
const accountController = require('../controllers/accountController');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

router.get('/', authenticate, accountController);

module.exports = router;
