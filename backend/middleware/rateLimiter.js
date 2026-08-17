const requestCounts = new Map();

let lastCleanup = Date.now();
const CLEANUP_INTERVAL = 5 * 60 * 1000;

function cleanupStaleKeys() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  for (const [key, timestamps] of requestCounts) {
    const active = timestamps.filter(t => now - t < 60000);
    if (active.length === 0) requestCounts.delete(key);
    else requestCounts.set(key, active);
  }
}

const rateLimiter = (maxRequests = 5, windowMs = 60000) => {
  return (req, res, next) => {
    cleanupStaleKeys();
    const key = req.ip + ':' + req.originalUrl;
    const now = Date.now();
    if (!requestCounts.has(key)) {
      requestCounts.set(key, []);
    }
    const timestamps = requestCounts.get(key).filter(t => now - t < windowMs);
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });
    }
    timestamps.push(now);
    requestCounts.set(key, timestamps);
    next();
  };
};

module.exports = { rateLimiter };
