const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../models/User');

const createLoginController = (requiredRole) => async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  const invalidCredentialsMessage = requiredRole === 'admin'
    ? 'Invalid administrator email or password.'
    : requiredRole === 'manager'
      ? 'Invalid manager email or password.'
      : 'Invalid email or password.';
  if (!user || (requiredRole && user.role !== requiredRole)) {
    return res.status(401).json({ message: invalidCredentialsMessage });
  }
  if (!user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: invalidCredentialsMessage });
  }
  if (user.approvalStatus === 'pending') {
    return res.status(403).json({ message: 'Your account is waiting for administrator approval.' });
  }
  if (user.approvalStatus === 'rejected') {
    return res.status(403).json({ message: 'Your account was not approved. Please contact the administrator.' });
  }
  if (!user.active) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
 
  const token = jwt.sign(
    { sub: user.id },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.status(200).json({
    message: 'Login successful.',
    token,
    user: {
      id: user.id,
      name: user.name,
      address: user.address,
      email: user.email,
      phone: user.phone,
      role: user.role,
      accountNumber: user.accountNumber,
      balancePaise: user.balancePaise,
      approvalStatus: user.approvalStatus || 'approved',
    },
  });
};

const loginController = createLoginController();
loginController.forRole = createLoginController;

module.exports = loginController;
