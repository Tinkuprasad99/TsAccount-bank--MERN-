const User = require('../models/User');
const generateAccountNumber = require('../utils/accountNumber');

const migrateLegacyAccounts = async () => {
  const legacyUsers = await User.find({
    $or: [
      { name: { $exists: false } },
      { accountNumber: { $exists: false } },
    ],
  });

  for (const user of legacyUsers) {
    if (!user.name) user.name = user.email.split('@')[0];
    if (!user.accountNumber) user.accountNumber = generateAccountNumber();
    await user.save();
  }
};

module.exports = migrateLegacyAccounts;
