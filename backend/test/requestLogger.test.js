const test = require('node:test');
const assert = require('node:assert/strict');
const requestLogger = require('../middleware/requestLogger');

test('logs request start and completion with a request ID', () => {
  const originalConsoleInfo = console.info;
  const logs = [];
  const listeners = {};
  const req = { method: 'POST', path: '/api/login' };
  const res = {
    statusCode: 200,
    setHeader(name, value) {
      this.header = { name, value };
    },
    once(event, callback) {
      listeners[event] = callback;
    },
  };
  let nextCalled = false;

  console.info = (line) => logs.push(JSON.parse(line));
  try {
    requestLogger(req, res, () => {
      nextCalled = true;
    });
    listeners.finish();
  } finally {
    console.info = originalConsoleInfo;
  }

  assert.equal(nextCalled, true);
  assert.equal(res.header.name, 'X-Request-Id');
  assert.equal(res.header.value, req.requestId);
  assert.equal(logs.length, 2);
  assert.equal(logs[0].event, 'request_started');
  assert.equal(logs[1].event, 'request_completed');
  assert.equal(logs[0].requestId, logs[1].requestId);
  assert.equal(logs[1].statusCode, 200);
});
