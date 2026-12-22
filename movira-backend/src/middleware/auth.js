const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'movira-dev-secret-change-in-production';

function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id || user._id),
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function extractUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const decoded = extractUser(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  req.user = decoded;
  next();
}

function optionalAuth(req, _res, next) {
  req.user = extractUser(req) || { sub: 'guest-user', email: 'guest@movira.app', name: 'Guest Dancer' };
  next();
}

module.exports = { signToken, requireAuth, optionalAuth };
