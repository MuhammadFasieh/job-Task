const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Admin-only: list all users
router.get('/users', authenticate, requireAdmin, adminController.listUsers);

// Admin-only: update a user's role
router.patch('/users/:userId/role', authenticate, requireAdmin, adminController.updateUserRole);

// Admin-only: login activity logs
router.get('/login-activity', authenticate, requireAdmin, adminController.listLoginActivity);

module.exports = router;

