const User = require('../models/User');
const LoginActivity = require('../models/LoginActivity');
const ROLES = require('../utils/roles');

async function listUsers(req, res) {
  const users = await User.find().select('-passwordHash -refreshTokenHash');
  res.json(users);
}

async function updateUserRole(req, res) {
  const { userId } = req.params;
  const { role } = req.body;

  if (!Object.values(ROLES).includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  user.role = role;
  await user.save();

  res.json({
    id: user._id,
    email: user.email,
    role: user.role
  });
}

async function listLoginActivity(req, res) {
  const logs = await LoginActivity.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('user', 'email role');
  res.json(logs);
}

module.exports = {
  listUsers,
  updateUserRole,
  listLoginActivity
};

