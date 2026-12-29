export function errorHandler(err, req, res, next) {
  const isDev = process.env.NODE_ENV === 'development';
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[${new Date().toISOString()}] ${status} ${req.method} ${req.path}:`, message);
  if (isDev && err.stack) console.error(err.stack);

  res.status(status).json({
    success: false,
    message,
    ...(isDev && err.stack ? { stack: err.stack } : {}),
  });
}

export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
}
