require('dotenv').config();

const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const connectToDatabase = require('../config/database');
const User = require('../models/User');
const generateAccountNumber = require('../utils/accountNumber');

const seedTestUser = async () => {
  const generatedEmail = `test-${randomBytes(8).toString('hex')}@example.com`;
  const email = (process.env.TEST_USER_EMAIL || generatedEmail)
    .trim()
    .toLowerCase();
  const password = process.env.TEST_USER_PASSWORD || randomBytes(24).toString('base64url');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('TEST_USER_EMAIL must be a valid email address.');
  }

  if (password.length < 8 || password.length > 72) {
    throw new Error('Test password must be between 8 and 72 characters.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await connectToDatabase();
  await User.create({
    name: 'Test Customer',
    email,
    passwordHash,
    accountNumber: generateAccountNumber(),
  });

  console.log(`Test login user: ${email}`);
  console.log(`Test login password: ${password}`);
};

seedTestUser()
  .catch((error) => {
    console.error('Failed to seed test user:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
