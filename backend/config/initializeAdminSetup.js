const AdminSetup = require('../models/AdminSetup');
const User = require('../models/User');

const SETUP_ID = 'main-admin';

const initializeAdminSetup = async () => {
  const existingAdmin = await User.findOne({ role: 'admin' }).select('_id').lean();
  const setup = await AdminSetup.findOneAndUpdate(
    { _id: SETUP_ID },
    {
      $setOnInsert: {
        status: existingAdmin ? 'complete' : 'available',
        adminId: existingAdmin?._id || null,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  if (existingAdmin && setup.status !== 'complete') {
    await AdminSetup.updateOne(
      { _id: SETUP_ID },
      { $set: { status: 'complete', adminId: existingAdmin._id, claimedAt: null } },
    );
  } else if (!existingAdmin && setup.status === 'claimed') {
    await AdminSetup.updateOne(
      { _id: SETUP_ID, status: 'claimed' },
      { $set: { status: 'available', claimedAt: null } },
    );
  }
};

module.exports = initializeAdminSetup;
