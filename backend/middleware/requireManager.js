const requireManager = (req, res, next) => {
  if (req.user.role !== 'manager') {
    return res.status(403).json({ message: 'Manager access is required.' });
  }

  return next();
};

module.exports = requireManager;
