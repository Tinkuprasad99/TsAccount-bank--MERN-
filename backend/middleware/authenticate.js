const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Sign in to continue.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);

    if (!user || !user.active) {
      return res.status(401).json({ message: 'This account is unavailable.' });
    }
    if (user.role === 'customer') {
      return res.status(403).json({ message: 'Customer sign-in is disabled. Contact your account manager.' });
    }
    if (user.approvalStatus === 'pending' || user.approvalStatus === 'rejected') {
      return res.status(403).json({ message: 'This account is not approved.' });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your session has expired. Sign in again.' });
    }

    return next(error);
  }
};

module.exports = authenticate;
