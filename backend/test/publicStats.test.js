const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('../models/User');
const { getPublicStats } = require('../controllers/publicStatsController');

test('public stats returns live customer and manager account counts', async () => {
  const originalCountDocuments = User.countDocuments;
  const queries = [];
  User.countDocuments = async (query) => {
    queries.push(query);
    return query.role === 'customer' ? 12 : 3;
  };

  const response = {
    json(payload) {
      return payload;
    },
  };

  try {
    const result = await getPublicStats({}, response);

    assert.deepEqual(result, { customerCount: 12, managerCount: 3 });
    assert.deepEqual(queries, [{ role: 'customer' }, { role: 'manager' }]);
  } finally {
    User.countDocuments = originalCountDocuments;
  }
});
