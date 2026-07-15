import crypto from 'crypto';

export function requestContext(req, res, next) {
  const startedAt = process.hrtime.bigint();
  req.requestId = req.get('x-request-id') || crypto.randomUUID();
  res.setHeader('x-request-id', req.requestId);
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const entry = { timestamp: new Date().toISOString(), requestId: req.requestId, method: req.method, path: req.originalUrl, status: res.statusCode, durationMs: Number(durationMs.toFixed(1)) };
    console.log(JSON.stringify(entry));
  });
  next();
}
