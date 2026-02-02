const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const LoginActivity = require('../models/LoginActivity');
const {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  compareRefreshToken,
  verifyRefreshToken
} = require('../services/token.service');
const ROLES = require('../utils/roles');

function getClientDetails(req) {
  return {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'] || 'unknown'
  };
}

async function signup(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ message: 'Email already in use' });
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // For demo: first user becomes admin, others regular users
  const userCount = await User.countDocuments();
  const role = userCount === 0 ? ROLES.ADMIN : ROLES.USER;

  const user = await User.create({
    email,
    passwordHash,
    role,
    oauthProvider: 'local'
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshTokenHash = await hashRefreshToken(refreshToken);
  await user.save();

  await LoginActivity.create({
    user: user._id,
    ...getClientDetails(req),
    success: true,
    method: 'local'
  });

  // For browser apps: send refresh token as httpOnly cookie (simplified here)
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: false // set true behind HTTPS in real setups
  });

  res.status(201).json({
    user: {
      id: user._id,
      email: user.email,
      role: user.role
    },
    accessToken
  });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');
  if (!user) {
    await LoginActivity.create({
      user: null,
      ...getClientDetails(req),
      success: false,
      method: 'local'
    });
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const validPassword = await user.comparePassword(password);
  if (!validPassword) {
    await LoginActivity.create({
      user: user._id,
      ...getClientDetails(req),
      success: false,
      method: 'local'
    });
    return res.status(400).json({ message: 'Invalid credentials' });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshTokenHash = await hashRefreshToken(refreshToken);
  await user.save();

  await LoginActivity.create({
    user: user._id,
    ...getClientDetails(req),
    success: true,
    method: 'local'
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: false
  });

  res.json({
    user: {
      id: user._id,
      email: user.email,
      role: user.role
    },
    accessToken
  });
}

async function refreshToken(req, res) {
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ message: 'Missing refresh token' });
  }

  // Verify and decode the JWT refresh token
  const decoded = verifyRefreshToken(refreshToken);
  if (!decoded) {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }

  // Find user by ID from the token
  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user) {
    return res.status(401).json({ message: 'User not found' });
  }

  // Verify the token hash matches (for revocation support)
  const valid = await compareRefreshToken(refreshToken, user.refreshTokenHash);
  if (!valid) {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }

  // Generate new tokens
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  user.refreshTokenHash = await hashRefreshToken(newRefreshToken);
  await user.save();

  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: false
  });

  res.json({ accessToken: newAccessToken });
}

async function logout(req, res) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required to logout (demo simplification)' });
  }

  const user = await User.findOne({ email }).select('+refreshTokenHash');
  if (user) {
    user.refreshTokenHash = null;
    await user.save();
  }

  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out' });
}

async function me(req, res) {
  res.json({ user: req.user || null });
}

module.exports = {
  signup,
  login,
  refreshToken,
  logout,
  me
};

