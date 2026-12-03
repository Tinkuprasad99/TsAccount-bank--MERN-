const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminSetup = require('../../models/AdminSetup');
const User = require('../../models/User');
const generateAccountNumber = require('../../utils/accountNumber');
const normalizePhoneNumber = require('../../utils/phoneNumber');

const SETUP_ID = 'main-admin';

const getMainAdminSetupStatus = async (req, res) => {
  const setup = await AdminSetup.findById(SETUP_ID).lean();
  const existingAdmin = await User.exists({ role: 'admin' });
  return res.json({
    available: Boolean(setup && setup.status === 'available' && !existingAdmin),
  });
};

const setupMainAdmin = async (req, res) => {
  const { name, address, email, password, phone } = req.body;
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const normalizedPhone = normalizePhoneNumber(phone);
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof address !== 'string' ||
    !address.trim() ||
    address.trim().length > 300 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    typeof password !== 'string' ||
    password.length < 12 ||
    password.length > 72 ||
    !phone ||
    normalizedPhone === null
  ) {
    return res.status(400).json({ message: 'Enter a valid name, address, email, phone number and password (12–72 characters).' });
  }

  const claim = await AdminSetup.findOneAndUpdate(
    { _id: SETUP_ID, status: 'available' },
    { $set: { status: 'claimed', claimedAt: new Date() } },
    { new: true },
  );
  if (!claim) {
    return res.status(409).json({ message: 'Main Admin setup is already complete or in progress.' });
  }

  let admin;
  try {
    const existingAdmin = await User.findOne({ role: 'admin' }).select('_id').lean();
    if (existingAdmin) {
      await AdminSetup.updateOne(
        { _id: SETUP_ID, status: 'claimed' },
        { $set: { status: 'complete', adminId: existingAdmin._id, claimedAt: null } },
      );
      return res.status(409).json({ message: 'Main Admin setup is already complete.' });
    }

    if (await User.exists({ email: normalizedEmail })) {
      await AdminSetup.updateOne(
        { _id: SETUP_ID, status: 'claimed' },
        { $set: { status: 'available', claimedAt: null } },
      );
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    admin = await User.create({
      name: name.trim(),
      address: address.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'admin',
      approvalStatus: 'approved',
      accountNumber: generateAccountNumber(),
    });

    await AdminSetup.updateOne(
      { _id: SETUP_ID, status: 'claimed' },
      { $set: { status: 'complete', adminId: admin._id, claimedAt: null } },
    );
  } catch (error) {
    if (admin) {
      await AdminSetup.updateOne(
        { _id: SETUP_ID, status: 'claimed' },
        { $set: { status: 'complete', adminId: admin._id, claimedAt: null } },
      );
    } else {
      await AdminSetup.updateOne(
        { _id: SETUP_ID, status: 'claimed' },
        { $set: { status: 'available', claimedAt: null } },
      );
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    throw error;
  }

  const token = jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  return res.status(201).json({
    message: 'Main Administrator account created.',
    token,
    user: {
      id: admin.id,
      name: admin.name,
      address: admin.address,
      email: admin.email,
      phone: admin.phone,
      role: admin.role,
      accountNumber: admin.accountNumber,
      balancePaise: admin.balancePaise,
      approvalStatus: admin.approvalStatus,
    },
  });
};

module.exports = { getMainAdminSetupStatus, setupMainAdmin };
