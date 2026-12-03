const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const generateAccountNumber = require('../utils/accountNumber');
const normalizePhoneNumber = require('../utils/phoneNumber');

const accountFields = 'name email phone role managerId accountNumber balancePaise active approvalStatus createdBy createdAt';

function customerQuery(req, conditions = {}) {
  return {
    ...conditions,
    role: 'customer',
    ...(req.user.role === 'manager' ? { managerId: req.user.id } : {}),
  };
}

const listCustomers = async (req, res) => {
  const customers = await User.find(customerQuery(req))
    .select(accountFields)
    .sort({ createdAt: -1 })
    .populate('managerId', 'name email')
    .lean();

  return res.json({ customers });
};

const listTransactions = async (req, res) => {
  let filter = {};
  if (req.user.role === 'manager') {
    const managedCustomers = await User.find(customerQuery(req)).select('_id').lean();
    filter = { userId: { $in: managedCustomers.map((customer) => customer._id) } };
  }

  const transactions = await Transaction.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('userId', 'name email accountNumber')
    .lean();

  return res.json({ transactions });
};

const getCustomerDetail = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }

  const customer = await User.findOne(customerQuery(req, { _id: req.params.id }))
    .select(accountFields)
    .populate('createdBy', 'name email')
    .populate('managerId', 'name email')
    .lean();

  if (!customer) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }

  const transactions = await Transaction.find({ userId: customer._id })
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ customer, transactions });
};

const createCustomer = async (req, res) => {
  const { name, email, role = 'customer', phone } = req.body;
  const normalizedPhone = normalizePhoneNumber(phone);

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.trim().length > 100 ||
    role !== 'customer' ||
    normalizedPhone === null ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ message: 'Enter a valid customer name, email and phone number.' });
  }
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  try {
    const account = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      accountNumber: generateAccountNumber(),
      role: 'customer',
      managerId: req.user.role === 'manager' ? req.user.id : null,
      approvalStatus: 'approved',
      createdBy: req.user.id,
    });

    return res.status(201).json({ account: await User.findById(account.id).select(accountFields).lean() });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    throw error;
  }
};

const updateCustomer = async (req, res) => {
  const { name, email, phone } = req.body;
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }

  const normalizedPhone = phone === undefined ? undefined : normalizePhoneNumber(phone);
  if (
    (name !== undefined &&
      (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) ||
    (email !== undefined &&
      (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) ||
    normalizedPhone === null
  ) {
    return res.status(400).json({ message: 'Enter a valid name, email address and phone number.' });
  }

  const updates = {};
  if (name !== undefined) updates.name = name.trim();
  if (email !== undefined) updates.email = email.trim().toLowerCase();
  if (normalizedPhone !== undefined) updates.phone = normalizedPhone;
  if (!Object.keys(updates).length) {
    return res.status(400).json({ message: 'Provide a name or email to update.' });
  }

  try {
    const customer = await User.findOneAndUpdate(
      customerQuery(req, { _id: req.params.id }),
      { $set: updates },
      { new: true, runValidators: true },
    ).select(accountFields);

    if (!customer) {
      return res.status(404).json({ message: 'Customer account not found.' });
    }
    return res.json({ customer });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    throw error;
  }
};

const updateApprovalStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }
  const { approvalStatus } = req.body;
  if (!['approved', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ message: 'Choose approved or rejected for the account.' });
  }

  const customer = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'customer' },
    { $set: { approvalStatus } },
    { new: true, runValidators: true },
  ).select(accountFields);

  if (!customer) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }
  return res.json({ customer });
};

const listManagers = async (req, res) => {
  const managers = await User.find({ role: 'manager' })
    .select('name email phone role accountNumber active approvalStatus createdBy createdAt')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ managers });
};

const updateManager = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Manager account not found.' });
  }
  const { name, email, phone } = req.body;
  const normalizedPhone = phone === undefined ? undefined : normalizePhoneNumber(phone);
  if (
    (name !== undefined &&
      (typeof name !== 'string' || !name.trim() || name.trim().length > 100)) ||
    (email !== undefined &&
      (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) ||
    normalizedPhone === null
  ) {
    return res.status(400).json({ message: 'Enter a valid manager name, email address and phone number.' });
  }

  const updates = {};
  if (name !== undefined) updates.name = name.trim();
  if (email !== undefined) updates.email = email.trim().toLowerCase();
  if (normalizedPhone !== undefined) updates.phone = normalizedPhone;
  if (!Object.keys(updates).length) {
    return res.status(400).json({ message: 'Provide a manager name, email or phone number to update.' });
  }

  try {
    const manager = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'manager' },
      { $set: updates },
      { new: true, runValidators: true },
    ).select('name email phone role accountNumber active approvalStatus createdBy createdAt');
    if (!manager) {
      return res.status(404).json({ message: 'Manager account not found.' });
    }
    return res.json({ manager });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    throw error;
  }
};

const updateManagerActiveStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Manager account not found.' });
  }
  if (typeof req.body.active !== 'boolean') {
    return res.status(400).json({ message: 'Choose whether the manager account should be active.' });
  }

  const manager = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'manager', approvalStatus: 'approved' },
    { $set: { active: req.body.active } },
    { new: true, runValidators: true },
  ).select('name email phone role accountNumber active approvalStatus createdBy createdAt');
  if (!manager) {
    return res.status(404).json({ message: 'Approved manager account not found.' });
  }
  return res.json({ manager });
};

const updateManagerApproval = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Manager account not found.' });
  }
  const { approvalStatus } = req.body;
  if (!['approved', 'rejected'].includes(approvalStatus)) {
    return res.status(400).json({ message: 'Choose approved or rejected for the manager account.' });
  }

  const manager = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'manager' },
    { $set: { approvalStatus } },
    { new: true, runValidators: true },
  ).select('name email phone role accountNumber active approvalStatus createdBy createdAt');

  if (!manager) {
    return res.status(404).json({ message: 'Manager account not found.' });
  }
  return res.json({ manager });
};

const closeCustomer = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }

  const customer = await User.findOneAndUpdate(
    customerQuery(req, { _id: req.params.id, active: true }),
    { $set: { active: false } },
    { new: true },
  ).select(accountFields);

  if (!customer) {
    return res.status(404).json({ message: 'Active customer account not found.' });
  }
  return res.json({ customer, message: 'Account closed. Transaction history is retained.' });
};

const reopenCustomer = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }

  const customer = await User.findOneAndUpdate(
    customerQuery(req, {
      _id: req.params.id,
      active: false,
      approvalStatus: { $nin: ['pending', 'rejected'] },
    }),
    { $set: { active: true } },
    { new: true },
  ).select(accountFields);

  if (!customer) {
    return res.status(404).json({ message: 'Approved closed customer account not found.' });
  }
  return res.json({ customer, message: 'Customer account reopened.' });
};

const transact = async (req, res) => {
  const { type, amount, description = '' } = req.body;
  const amountText = typeof amount === 'number' || typeof amount === 'string'
    ? String(amount).trim()
    : '';
  const amountParts = amountText.split('.');
  const amountPaise = /^\d+(?:\.\d{1,2})?$/.test(amountText)
    ? Number(amountParts[0]) * 100 + Number((amountParts[1] || '').padEnd(2, '0'))
    : NaN;

  if (
    !['deposit', 'withdrawal'].includes(type) ||
    !Number.isSafeInteger(amountPaise) ||
    amountPaise <= 0 ||
    amountPaise > 100000000000 ||
    typeof description !== 'string' ||
    description.length > 160
  ) {
    return res.status(400).json({ message: 'Enter a valid transaction type, amount and note.' });
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Customer account not found.' });
  }

  const filter = customerQuery(req, {
    _id: req.params.id,
    active: true,
    approvalStatus: { $nin: ['pending', 'rejected'] },
  });
  const change = type === 'deposit' ? amountPaise : -amountPaise;
  const updateFilter = type === 'withdrawal'
    ? { ...filter, balancePaise: { $gte: amountPaise } }
    : filter;
  const customer = await User.findOneAndUpdate(
    updateFilter,
    { $inc: { balancePaise: change } },
    { new: true },
  ).select(accountFields);

  if (!customer) {
    const existing = await User.findOne(customerQuery(req, { _id: req.params.id }))
      .select('active approvalStatus')
      .lean();
    if (!existing || !existing.active) {
      return res.status(404).json({ message: 'Active customer account not found.' });
    }
    if (existing.approvalStatus === 'pending' || existing.approvalStatus === 'rejected') {
      return res.status(403).json({ message: 'Customer account is not approved.' });
    }
    if (type === 'withdrawal') {
      return res.status(400).json({ message: 'Insufficient funds for this debit.' });
    }
    return res.status(404).json({ message: 'Active customer account not found.' });
  }

  const transaction = await Transaction.create({
    userId: customer.id,
    createdBy: req.user.id,
    type,
    amountPaise,
    balanceAfterPaise: customer.balancePaise,
    description: description.trim() || (type === 'deposit' ? 'Cash deposit' : 'Cash withdrawal'),
  });

  return res.status(201).json({ customer, transaction });
};

module.exports = {
  listCustomers,
  listTransactions,
  getCustomerDetail,
  createCustomer,
  updateCustomer,
  updateApprovalStatus,
  listManagers,
  updateManager,
  updateManagerActiveStatus,
  updateManagerApproval,
  closeCustomer,
  reopenCustomer,
  transact,
};
