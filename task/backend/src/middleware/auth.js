const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const ROLES = require('../utils/roles');

// Attach `req.user` if access token is valid
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Missing access token' });
    }

    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub);

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    };

    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Like authenticate(), but never blocks the request.
// If a token is present+valid, sets req.user. Otherwise leaves req.user undefined.
async function authenticateOptional(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) return next();

    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return next();

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role
    };

    return next();
  } catch {
    // Silent by design (common on first page load when not logged in)
    return next();
  }
}

// Factory that enforces role-based access
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }

    next();
  };
}

// Convenience middlewares
const requireAdmin = requireRole(ROLES.ADMIN);
const requireManagerOrAdmin = requireRole(ROLES.ADMIN, ROLES.MANAGER);

module.exports = {
  authenticate,
  authenticateOptional,
  requireRole,
  requireAdmin,
  requireManagerOrAdmin
};

