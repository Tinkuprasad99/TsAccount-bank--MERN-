const Transaction = require('../models/Transaction');

const accountController = async (req, res) => {
  const transactions = await Transaction.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  return res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      address: req.user.address,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      accountNumber: req.user.accountNumber,
      balancePaise: req.user.balancePaise,
      active: req.user.active,
      approvalStatus: req.user.approvalStatus || 'approved',
    },
    transactions,
  });
};

module.exports = accountController;
