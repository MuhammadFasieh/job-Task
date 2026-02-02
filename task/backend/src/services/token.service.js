const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const env = require('../config/env');

// For interview-level clarity we keep token helpers small and explicit

function generateAccessToken(user) {
  const payload = {
    sub: user.id || user._id.toString(),
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN
  });
}

function generateRefreshToken(user) {
  const payload = {
    sub: user.id || user._id.toString(),
    email: user.email,
    type: 'refresh'
  };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN
  });
}

async function hashRefreshToken(refreshToken) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(refreshToken, salt);
}

async function compareRefreshToken(refreshToken, refreshTokenHash) {
  if (!refreshTokenHash) return false;
  
  // First verify the JWT signature and expiration
  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    if (decoded.type !== 'refresh') {
      return false;
    }
  } catch (error) {
    // JWT is invalid (expired, malformed, or wrong secret)
    return false;
  }
  
  // Then verify the hash matches (for revocation support)
  return bcrypt.compare(refreshToken, refreshTokenHash);
}

function verifyRefreshToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    if (decoded.type !== 'refresh') {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  compareRefreshToken,
  verifyRefreshToken
};

