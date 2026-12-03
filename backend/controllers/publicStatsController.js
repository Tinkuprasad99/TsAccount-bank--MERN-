const User = require('../models/User');

async function getPublicStats(req, res) {
  const [customerCount, managerCount] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'manager' }),
  ]);

  return res.json({ customerCount, managerCount });
}

module.exports = { getPublicStats };
