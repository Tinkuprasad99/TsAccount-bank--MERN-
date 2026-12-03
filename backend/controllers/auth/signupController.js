const bcrypt = require('bcryptjs');
const User = require('../../models/User');
const generateAccountNumber = require('../../utils/accountNumber');
const normalizePhoneNumber = require('../../utils/phoneNumber');

const signupController = async (req, res) => {
  const { name, email, password, phone, role = 'manager' } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = normalizePhoneNumber(phone);

  if (role !== 'manager') {
    return res.status(400).json({ message: 'Only manager signup is available.' });
  }

  if (normalizedPhone === null) {
    return res.status(400).json({ message: 'Enter a valid phone number in international format.' });
  }

  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      passwordHash,
      role,
      accountNumber: generateAccountNumber(),
      approvalStatus: 'pending',
    });

    return res.status(201).json({
      message: 'Manager signup request submitted. An administrator must approve your account before you can sign in.',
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

module.exports = signupController;
