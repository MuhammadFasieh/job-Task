const mongoose = require('mongoose');

const loginActivitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    ipAddress: String,
    userAgent: String,
    success: {
      type: Boolean,
      default: true
    },
    method: {
      type: String,
      enum: ['local', 'google', 'keycloak'],
      default: 'local'
    }
  },
  { timestamps: true }
);

const LoginActivity = mongoose.model('LoginActivity', loginActivitySchema);

module.exports = LoginActivity;

