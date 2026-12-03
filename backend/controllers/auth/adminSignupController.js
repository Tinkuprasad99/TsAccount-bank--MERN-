const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const AdminSignupInvite = require('../../models/AdminSignupInvite');
const User = require('../../models/User');
const generateAccountNumber = require('../../utils/accountNumber');
const normalizePhoneNumber = require('../../utils/phoneNumber');
const { hashCode } = require('../adminSignupInviteController');

const MAX_CODE_ATTEMPTS = 5;

const adminSignupController = async (req, res) => {
  const { name, address = '', email, password, phone, confirmationCode } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = normalizePhoneNumber(phone);

  if (normalizedPhone === null) {
    return res.status(400).json({ message: 'Enter a valid phone number in international format.' });
  }
  if (!/^\d{6}$/.test(confirmationCode || '')) {
    return res.status(400).json({ message: 'Enter the six-digit administrator signup code.' });
  }
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const now = new Date();
  const invitation = await AdminSignupInvite.findOne({
    email: normalizedEmail,
    expiresAt: { $gt: now },
    usedAt: null,
    attempts: { $lt: MAX_CODE_ATTEMPTS },
  }).select('+codeHash');

  if (!invitation) {
    return res.status(400).json({ message: 'The administrator signup code is invalid, expired or already used.' });
  }

  const submittedHash = Buffer.from(hashCode(normalizedEmail, confirmationCode), 'hex');
  const storedHash = Buffer.from(invitation.codeHash, 'hex');
  const isValidCode = submittedHash.length === storedHash.length &&
    crypto.timingSafeEqual(submittedHash, storedHash);

  if (!isValidCode) {
    await AdminSignupInvite.updateOne(
      { _id: invitation._id, attempts: { $lt: MAX_CODE_ATTEMPTS }, usedAt: null },
      { $inc: { attempts: 1 } },
    );
    return res.status(400).json({ message: 'The administrator signup code is invalid, expired or already used.' });
  }

  const claimedInvite = await AdminSignupInvite.findOneAndUpdate(
    {
      _id: invitation._id,
      codeHash: invitation.codeHash,
      expiresAt: { $gt: now },
      usedAt: null,
      attempts: { $lt: MAX_CODE_ATTEMPTS },
    },
    { $set: { usedAt: now } },
    { new: true },
  );

  if (!claimedInvite) {
    return res.status(400).json({ message: 'The administrator signup code is invalid, expired or already used.' });
  }

  try {
    const user = await User.create({
      name: name.trim(),
      address: typeof address === 'string' ? address.trim() : '',
      email: normalizedEmail,
      phone: normalizedPhone,
      passwordHash: await bcrypt.hash(password, 12),
      role: 'admin',
      approvalStatus: 'approved',
      createdBy: claimedInvite.createdBy,
      accountNumber: generateAccountNumber(),
    });

    return res.status(201).json({
      message: 'Administrator account created. You can now sign in.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        accountNumber: user.accountNumber,
        balancePaise: user.balancePaise,
        approvalStatus: user.approvalStatus,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    throw error;
  }
};

module.exports = adminSignupController;
