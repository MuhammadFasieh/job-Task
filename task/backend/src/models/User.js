const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const ROLES = require('../utils/roles');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false // never return by default
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER
    },
    // For demo: store one active refresh token hash per user
    refreshTokenHash: {
      type: String,
      select: false
    },
    oauthProvider: {
      type: String,
      enum: ['local', 'google', 'keycloak'],
      default: 'local'
    },
    oauthId: {
      type: String
    }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

const User = mongoose.model('User', userSchema);

module.exports = User;

