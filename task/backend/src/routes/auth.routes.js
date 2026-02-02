const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const oauthController = require('../controllers/oauth.controller');
const { authenticate, authenticateOptional } = require('../middleware/auth');

const router = express.Router();

// Email/password signup
router.post(
  '/signup',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/[A-Z]/)
      .withMessage('Password must contain an uppercase letter')
      .matches(/[0-9]/)
      .withMessage('Password must contain a number')
  ],
  authController.signup
);

// Email/password login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
  ],
  authController.login
);

// JWT refresh
router.post('/refresh', authController.refreshToken);

// Logout
router.post('/logout', authController.logout);

// Current user info
// Dev-friendly: do not return 401 when logged out; just return { user: null }.
router.get('/me', authenticateOptional, authController.me);

// OAuth2 (Keycloak) login
router.get('/keycloak/login', oauthController.keycloakLogin);
router.get('/keycloak/callback', oauthController.keycloakCallback);

module.exports = router;

