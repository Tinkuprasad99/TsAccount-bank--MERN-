const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const AdminSetup = require('../models/AdminSetup');
const AdminSignupInvite = require('../models/AdminSignupInvite');
const loginController = require('../controllers/auth/loginController');
const signupController = require('../controllers/auth/signupController');
const adminLoginController = require('../controllers/auth/loginController').forRole('admin');
const managerLoginController = require('../controllers/auth/loginController').forRole('manager');
const adminSignupController = require('../controllers/auth/adminSignupController');
const { setupMainAdmin } = require('../controllers/auth/mainAdminSetupController');
const {
  hashCode,
  sendAdminSignupInvite,
} = require('../controllers/adminSignupInviteController');
const {
  createCustomer,
  getCustomerDetail,
  updateManager,
  updateManagerActiveStatus,
  updateManagerApproval,
  updateApprovalStatus,
} = require('../controllers/adminController');
const normalizePhoneNumber = require('../utils/phoneNumber');
const authenticate = require('../middleware/authenticate');

function responseRecorder() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}

test('phone numbers normalize to international format and reject invalid values', () => {
  assert.equal(normalizePhoneNumber('+91 (98765) 43210'), '+919876543210');
  assert.equal(normalizePhoneNumber('9876543210'), null);
  assert.equal(normalizePhoneNumber(''), '');
  assert.equal(normalizePhoneNumber('not-a-phone'), null);
});

test('customer signup defaults to approval while legacy accounts stay approved', () => {
  const legacyAccount = new User({
    name: 'Existing Customer',
    email: 'legacy@example.com',
    passwordHash: 'hashed',
    accountNumber: '100000000001',
  });
  const signupAccount = new User({
    name: 'New Customer',
    email: 'new@example.com',
    passwordHash: 'hashed',
    accountNumber: '100000000002',
    approvalStatus: 'pending',
  });

  assert.equal(legacyAccount.approvalStatus, 'approved');
  assert.equal(signupAccount.approvalStatus, 'pending');
});

test('public signup rejects customer account creation', async () => {
  const res = responseRecorder();

  await signupController({
    body: {
      name: 'New Customer',
      email: 'new@example.com',
      phone: '+91 (98765) 43210',
      password: 'valid-password',
      role: 'customer',
    },
  }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.payload.message, /only manager signup/i);
});

test('manager signup creates an account that requires administrator approval', async (t) => {
  let createdAccount;
  t.mock.method(User, 'exists', async () => null);
  t.mock.method(User, 'create', async (account) => {
    createdAccount = account;
    return { ...account, id: '507f1f77bcf86cd799439013' };
  });
  t.mock.method(bcrypt, 'hash', async () => 'hashed-password');
  const res = responseRecorder();

  await signupController({
    body: {
      name: 'New Manager',
      email: 'manager@example.com',
      phone: '',
      password: 'valid-password',
      role: 'manager',
    },
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(createdAccount.role, 'manager');
  assert.equal(createdAccount.approvalStatus, 'pending');
  assert.match(res.payload.message, /administrator must approve/i);
});

test('public signup rejects the administrator role', async () => {
  const res = responseRecorder();

  await signupController({
    body: {
      name: 'Uninvited Admin',
      email: 'admin@example.com',
      password: 'valid-password',
      role: 'admin',
    },
  }, res);

  assert.equal(res.statusCode, 400);
});

test('admin login rejects customer credentials even when the password is valid', async (t) => {
  const user = {
    role: 'customer',
    passwordHash: 'hashed',
  };
  t.mock.method(User, 'findOne', () => ({ select: async () => user }));
  t.mock.method(bcrypt, 'compare', async () => true);
  const res = responseRecorder();

  await adminLoginController({
    body: { email: 'customer@example.com', password: 'valid-password' },
  }, res);

  assert.equal(res.statusCode, 401);
  assert.match(res.payload.message, /administrator email or password/i);
});

test('first Main Admin setup stores the requested profile and locks setup', async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-with-more-than-32-characters';
  t.after(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });

  const adminId = '507f1f77bcf86cd799439015';
  let createdAdmin;
  let setupUpdate;
  t.mock.method(AdminSetup, 'findOneAndUpdate', async () => ({ status: 'claimed' }));
  t.mock.method(AdminSetup, 'updateOne', async (filter, update) => {
    setupUpdate = { filter, update };
    return { modifiedCount: 1 };
  });
  t.mock.method(User, 'findOne', () => ({ select: () => ({ lean: async () => null }) }));
  t.mock.method(User, 'exists', async () => null);
  t.mock.method(User, 'create', async (values) => {
    createdAdmin = { ...values, _id: adminId, id: adminId, balancePaise: 0 };
    return createdAdmin;
  });
  t.mock.method(bcrypt, 'hash', async () => 'hashed-password');
  const res = responseRecorder();

  await setupMainAdmin({
    body: {
      name: 'Main Admin',
      address: '1 Admin Street',
      email: 'main@example.com',
      phone: '+14155550134',
      password: 'a-strong-password',
    },
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(createdAdmin.role, 'admin');
  assert.equal(createdAdmin.address, '1 Admin Street');
  assert.equal(createdAdmin.phone, '+14155550134');
  assert.equal(setupUpdate.update.$set.status, 'complete');
  assert.equal(setupUpdate.update.$set.adminId, adminId);
  assert.ok(res.payload.token);
});

test('manager login rejects customer credentials even when the password is valid', async (t) => {
  const user = { role: 'customer', passwordHash: 'hashed' };
  t.mock.method(User, 'findOne', () => ({ select: async () => user }));
  t.mock.method(bcrypt, 'compare', async () => true);
  const res = responseRecorder();

  await managerLoginController({
    body: { email: 'customer@example.com', password: 'valid-password' },
  }, res);

  assert.equal(res.statusCode, 401);
});

test('admin invitation reports missing SMTP configuration instead of creating an invite', async (t) => {
  const smtpKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM'];
  const originalValues = Object.fromEntries(smtpKeys.map((key) => [key, process.env[key]]));
  smtpKeys.forEach((key) => delete process.env[key]);
  t.after(() => {
    smtpKeys.forEach((key) => {
      if (originalValues[key] === undefined) delete process.env[key];
      else process.env[key] = originalValues[key];
    });
  });
  const res = responseRecorder();

  await sendAdminSignupInvite({ body: { email: 'admin@example.com' } }, res);

  assert.equal(res.statusCode, 503);
  assert.match(res.payload.message, /SMTP is configured/i);
});

test('login blocks a valid customer password while approval is pending', async (t) => {
  const user = {
    approvalStatus: 'pending',
    passwordHash: 'hashed',
  };
  t.mock.method(User, 'findOne', () => ({ select: async () => user }));
  t.mock.method(bcrypt, 'compare', async () => true);
  const res = responseRecorder();

  await loginController({ body: { email: 'pending@example.com', password: 'valid-password' } }, res);

  assert.equal(res.statusCode, 403);
  assert.match(res.payload.message, /waiting for administrator approval/i);
});

test('administrator signup cannot complete without a valid invitation', async (t) => {
  t.mock.method(User, 'exists', async () => null);
  t.mock.method(AdminSignupInvite, 'findOne', () => ({
    select: async () => null,
  }));
  const res = responseRecorder();

  await adminSignupController({
    body: {
      name: 'Second Admin',
      email: 'admin@example.com',
      phone: '+1 415 555 0134',
      password: 'strong-password',
      confirmationCode: '123456',
    },
  }, res);

  assert.equal(res.statusCode, 400);
});

test('invalid administrator signup codes consume an attempt', async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-with-more-than-32-characters';
  t.after(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });

  const email = 'admin@example.com';
  const invitation = {
    _id: '507f1f77bcf86cd799439011',
    codeHash: hashCode(email, '482915'),
    attempts: 0,
  };
  let update;
  t.mock.method(User, 'exists', async () => null);
  t.mock.method(AdminSignupInvite, 'findOne', () => ({
    select: async () => invitation,
  }));
  t.mock.method(AdminSignupInvite, 'updateOne', async (filter, changes) => {
    update = { filter, changes };
  });
  const res = responseRecorder();

  await adminSignupController({
    body: {
      name: 'Second Admin',
      email,
      password: 'strong-password',
      confirmationCode: '111111',
    },
  }, res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(update.changes.$inc, { attempts: 1 });
  assert.deepEqual(update.filter.attempts, { $lt: 5 });
});

test('invited administrator signup verifies the code and records the inviter', async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-with-more-than-32-characters';
  t.after(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });

  const email = 'admin@example.com';
  const code = '482915';
  const invitation = {
    _id: '507f1f77bcf86cd799439011',
    email,
    codeHash: hashCode(email, code),
    createdBy: '507f191e810c19729de860ea',
    attempts: 0,
  };
  let createdAccount;
  t.mock.method(User, 'exists', async () => null);
  t.mock.method(AdminSignupInvite, 'findOne', () => ({
    select: async () => invitation,
  }));
  t.mock.method(AdminSignupInvite, 'findOneAndUpdate', async () => ({
    ...invitation,
    usedAt: new Date(),
  }));
  t.mock.method(User, 'create', async (account) => {
    createdAccount = account;
    return { ...account, id: '507f1f77bcf86cd799439012' };
  });
  const res = responseRecorder();

  await adminSignupController({
    body: {
      name: 'Second Admin',
      email,
      phone: '+1 415 555 0134',
      password: 'strong-password',
      confirmationCode: code,
    },
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(createdAccount.role, 'admin');
  assert.equal(createdAccount.approvalStatus, 'approved');
  assert.equal(createdAccount.createdBy, invitation.createdBy);
  assert.equal(createdAccount.phone, '+14155550134');
});

test('admin account creation endpoint cannot bypass the invitation signup flow', async () => {
  const res = responseRecorder();

  await createCustomer({
    body: {
      name: 'Second Admin',
      email: 'admin@example.com',
      phone: '+1 415 555 0134',
      password: 'strong-password',
      role: 'admin',
    },
    user: { id: '507f191e810c19729de860ea' },
  }, res);

  assert.equal(res.statusCode, 400);
});

test('admin approval action changes only to approved or rejected', async (t) => {
  let filter;
  let update;
  t.mock.method(User, 'findOneAndUpdate', (query, changes) => {
    filter = query;
    update = changes;
    return {
      select: async () => ({
        _id: '507f1f77bcf86cd799439011',
        approvalStatus: changes.$set.approvalStatus,
      }),
    };
  });
  const res = responseRecorder();

  await updateApprovalStatus({
    params: { id: '507f1f77bcf86cd799439011' },
    body: { approvalStatus: 'approved' },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.customer.approvalStatus, 'approved');
  assert.equal(filter.role, 'customer');
  assert.deepEqual(update.$set, { approvalStatus: 'approved' });
});

test('admin can approve a manager signup', async (t) => {
  let filter;
  t.mock.method(User, 'findOneAndUpdate', (query, changes) => {
    filter = query;
    return {
      select: async () => ({
        _id: '507f1f77bcf86cd799439013',
        role: 'manager',
        approvalStatus: changes.$set.approvalStatus,
      }),
    };
  });
  const res = responseRecorder();

  await updateManagerApproval({
    params: { id: '507f1f77bcf86cd799439013' },
    body: { approvalStatus: 'approved' },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(filter.role, 'manager');
  assert.equal(res.payload.manager.approvalStatus, 'approved');
});

test('manager-created customers are linked to that manager', async (t) => {
  const managerId = '507f191e810c19729de860ea';
  let createdAccount;
  t.mock.method(User, 'exists', async () => null);
  t.mock.method(User, 'create', async (account) => {
    createdAccount = account;
    return { id: '507f1f77bcf86cd799439014' };
  });
  t.mock.method(User, 'findById', () => ({
    select: () => ({ lean: async () => createdAccount }),
  }));
  const res = responseRecorder();

  await createCustomer({
    body: {
      name: 'Managed Customer',
      email: 'managed@example.com',
      phone: '+1 415 555 0134',
    },
    user: { id: managerId, role: 'manager' },
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(createdAccount.role, 'customer');
  assert.equal(createdAccount.passwordHash, undefined);
  assert.equal(createdAccount.managerId, managerId);
  assert.equal(createdAccount.createdBy, managerId);
});

test('customer login tokens cannot access authenticated account routes', async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  const secret = 'test-secret-with-more-than-32-characters';
  process.env.JWT_SECRET = secret;
  t.after(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });
  const token = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, secret);
  t.mock.method(User, 'findById', async () => ({
    role: 'customer',
    active: true,
    approvalStatus: 'approved',
  }));
  const req = { get: () => `Bearer ${token}` };
  const res = responseRecorder();
  let nextCalled = false;

  await authenticate(req, res, () => { nextCalled = true; });

  assert.equal(res.statusCode, 403);
  assert.equal(nextCalled, false);
});

test('administrator can update manager contact details', async (t) => {
  let filter;
  let update;
  t.mock.method(User, 'findOneAndUpdate', (query, changes) => {
    filter = query;
    update = changes;
    return {
      select: async () => ({ _id: query._id, ...changes.$set }),
    };
  });
  const res = responseRecorder();

  await updateManager({
    params: { id: '507f1f77bcf86cd799439013' },
    body: { name: 'Updated Manager', email: 'updated@example.com' },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(filter.role, 'manager');
  assert.deepEqual(update.$set, { name: 'Updated Manager', email: 'updated@example.com' });
});

test('administrator can deactivate an approved manager', async (t) => {
  let filter;
  let update;
  t.mock.method(User, 'findOneAndUpdate', (query, changes) => {
    filter = query;
    update = changes;
    return {
      select: async () => ({ _id: query._id, active: changes.$set.active }),
    };
  });
  const res = responseRecorder();

  await updateManagerActiveStatus({
    params: { id: '507f1f77bcf86cd799439013' },
    body: { active: false },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(filter.role, 'manager');
  assert.equal(filter.approvalStatus, 'approved');
  assert.deepEqual(update.$set, { active: false });
});

test('manager cannot access a customer assigned to another manager', async (t) => {
  let filter;
  t.mock.method(User, 'findOne', (query) => {
    filter = query;
    return {
      select() { return this; },
      populate() { return this; },
      lean: async () => null,
    };
  });
  const res = responseRecorder();

  await getCustomerDetail({
    params: { id: '507f1f77bcf86cd799439014' },
    user: { id: '507f191e810c19729de860ea', role: 'manager' },
  }, res);

  assert.equal(res.statusCode, 404);
  assert.equal(filter.managerId, '507f191e810c19729de860ea');
});

test('customer detail endpoint returns the account and its full history', async (t) => {
  const accountId = '507f1f77bcf86cd799439011';
  const customer = { _id: accountId, name: 'Customer', balancePaise: 1200 };
  const transactions = [
    { _id: 'latest', amountPaise: 200 },
    { _id: 'earlier', amountPaise: 1000 },
  ];
  t.mock.method(User, 'findOne', () => ({
    select() { return this; },
    populate() { return this; },
    lean: async () => customer,
  }));
  t.mock.method(Transaction, 'find', () => ({
    sort: () => ({ lean: async () => transactions }),
  }));
  const res = responseRecorder();

  await getCustomerDetail({
    params: { id: accountId },
    user: { id: '507f191e810c19729de860ea', role: 'admin' },
  }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.customer, customer);
  assert.deepEqual(res.payload.transactions, transactions);
});
