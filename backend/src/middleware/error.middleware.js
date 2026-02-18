// Centralized error middleware — returns consistent JSON: { success:false, message, details? }
module.exports = (err, req, res, next) => {
  // normalize
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // include details when available (prefer structured details, otherwise include stack in dev)
  const details = err.details || (process.env.NODE_ENV === 'development' ? err.stack : undefined);

  // log server-side error for observability
  console.error('Error:', { message, status, details: err.details || err.stack });

  const payload = { success: false, message };
  if (details) payload.details = details;

  res.status(status).json(payload);
};
