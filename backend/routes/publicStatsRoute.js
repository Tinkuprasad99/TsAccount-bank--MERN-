const express = require('express');
const { getPublicStats } = require('../controllers/publicStatsController');

const router = express.Router();

router.get('/', getPublicStats);

module.exports = router;
