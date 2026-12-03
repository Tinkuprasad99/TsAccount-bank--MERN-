const test = require('node:test');
const assert = require('node:assert/strict');
const credentialsBodyValidator = require('../middleware/validators/credentialsBodyValidator');
const validateRequest = require('../middleware/validators/validateRequest');

const validate = async (body) => {
  const req = { body };
  for (const validator of credentialsBodyValidator) {
    await validator.run(req);
  }

  let nextError;
  validateRequest(req, {}, (error) => {
    nextError = error;
  });

  return { req, nextError };
};

test('rejects invalid email and missing password', async () => {
  const { nextError } = await validate({ email: 'not-an-email' });

  assert.equal(nextError.status, 400);
  assert.equal(nextError.code, 'VALIDATION_ERROR');
  assert.deepEqual(
    nextError.errors.map(({ field }) => field),
    ['email', 'password'],
  );
});

test('normalizes email and passes a valid login body', async () => {
  const { req, nextError } = await validate({
    email: 'test@Example.com',
    password: 'valid-pass-123',
  });

  assert.equal(req.body.email, 'test@example.com');
  assert.equal(nextError, undefined);
});

test('global error handler formats validation errors and hides internal errors', () => {
  const errorHandler = require('../errorHandler');
  const originalConsoleError = console.error;
  const respond = (error) => {
    const res = {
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

    errorHandler(error, {}, res, (nextError) => {
      throw nextError;
    });

    return res;
  };

  console.error = () => {};
  try {
    const validationResponse = respond(
      Object.assign(new Error('Invalid request.'), {
        status: 400,
        code: 'VALIDATION_ERROR',
        errors: [{ field: 'email', message: 'A valid email is required.' }],
      }),
    );
    assert.equal(validationResponse.statusCode, 400);
    assert.deepEqual(validationResponse.payload.errors, [
      { field: 'email', message: 'A valid email is required.' },
    ]);

    const internalResponse = respond(new Error('database connection details'));
    assert.equal(internalResponse.statusCode, 500);
    assert.deepEqual(internalResponse.payload, {
      message: 'Internal server error.',
    });
  } finally {
    console.error = originalConsoleError;
  }
});
