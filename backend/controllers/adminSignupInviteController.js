const crypto = require('node:crypto');
const AdminSignupInvite = require('../models/AdminSignupInvite');
const User = require('../models/User');
const { sendEmail, isEmailConfigured } = require('../services/emailService');

const INVITE_LIFETIME_MS = 10 * 60 * 1000;

function hashCode(email, code) {
  return crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(`${email}:${code}`)
    .digest('hex');
}

const sendAdminSignupInvite = async (req, res) => {
  if (!isEmailConfigured()) {
    return res.status(503).json({ message: 'Administrator invitations are unavailable until SMTP is configured.' });
  }

  const email = req.body.email.trim().toLowerCase();
  const existingUser = await User.exists({ email });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = hashCode(email, code);
  const invitation = await AdminSignupInvite.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        codeHash,
        createdBy: req.user.id,
        expiresAt: new Date(Date.now() + INVITE_LIFETIME_MS),
        attempts: 0,
        usedAt: null,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  const frontendOrigin = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').replace(/\/+$/, '');
  const signupLink = `${frontendOrigin}/signup#invite=${encodeURIComponent(code)}`;

  try {
    await sendEmail({
      to: email,
      subject: 'TsAccount administrator signup invitation',
      text: `You have been invited to create an administrator account on TsAccount.\n\nOpen this one-time signup link within 10 minutes to complete registration:\n${signupLink}\n\nIf you were not expecting this invitation, you can ignore this email.`,
    });
  } catch (error) {
    await AdminSignupInvite.deleteOne({ _id: invitation._id, codeHash });
    throw error;
  }

  return res.status(200).json({
    message: 'Administrator signup link sent. It expires in 10 minutes.',
  });
};

module.exports = { sendAdminSignupInvite, hashCode };
