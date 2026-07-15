export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}`, requestId: req.requestId });
}

export function errorHandler(error, req, res, _next) {
  const status = error.status || (error.code === '23503' ? 400 : error.code === '23505' ? 409 : 500);
  const safeMessage = error.code === '23503' ? 'Referenced record was not found.' : error.code === '23505' ? 'A record with these details already exists.' : status >= 500 ? 'Internal server error.' : error.message;
  console.error(JSON.stringify({ timestamp: new Date().toISOString(), requestId: req.requestId, status, code: error.code, message: error.message, stack: process.env.NODE_ENV === 'production' ? undefined : error.stack }));
  res.status(status).json({ message: safeMessage, requestId: req.requestId });
}
