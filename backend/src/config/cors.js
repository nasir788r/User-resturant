const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export function isAllowedClientOrigin(origin, callback) {
  if (!origin || configuredOrigins.includes(origin)) {
    callback(null, true);
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    try {
      const { hostname, protocol } = new URL(origin);
      if (protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)) {
        callback(null, true);
        return;
      }
    } catch {
      callback(new Error('Invalid origin'));
      return;
    }
  }

  callback(new Error(`Origin ${origin} is not allowed by CORS`));
}
