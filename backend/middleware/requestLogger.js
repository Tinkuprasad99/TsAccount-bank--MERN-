const { randomUUID } = require('node:crypto');

const requestLogger = (req, res, next) => {
  const requestId = randomUUID();
  const startedAt = process.hrtime.bigint();
  const request = {
    requestId,
    method: req.method,
    path: req.path,
  };

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  console.info(JSON.stringify({ level: 'info', event: 'request_started', ...request }));

  res.once('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;

    console.info(JSON.stringify({
      level: 'info',
      event: 'request_completed',
      ...request,
      statusCode: res.statusCode,
      durationMs,
    }));
  });

  return next();
};

module.exports = requestLogger;
