const axios = require('axios');
const User = require('../models/User');
const LoginActivity = require('../models/LoginActivity');
const env = require('../config/env');
const { generateAccessToken, generateRefreshToken, hashRefreshToken } = require('../services/token.service');
const ROLES = require('../utils/roles');

// Construct Keycloak URLs from env
function getKeycloakConfig() {
  const baseRealmUrl = `${env.KEYCLOAK_BASE_URL}/realms/${env.KEYCLOAK_REALM}`;
  return {
    authorizeUrl: `${baseRealmUrl}/protocol/openid-connect/auth`,
    tokenUrl: `${baseRealmUrl}/protocol/openid-connect/token`
  };
}

// Step 1: redirect user to Keycloak login
async function keycloakLogin(req, res) {
  const { authorizeUrl } = getKeycloakConfig();
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/keycloak/callback`;

  const params = new URLSearchParams({
    client_id: env.KEYCLOAK_CLIENT_ID,
    response_type: 'code',
    scope: 'openid profile email',
    redirect_uri: redirectUri
  });

  res.redirect(`${authorizeUrl}?${params.toString()}`);
}

// Step 2: Keycloak redirects back with ?code=...
async function keycloakCallback(req, res) {
  const { tokenUrl } = getKeycloakConfig();
  const { code } = req.query;

  if (!code) {
    return res.status(400).json({ message: 'Missing authorization code' });
  }

  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/keycloak/callback`;

  try {
    const tokenRes = await axios.post(
      tokenUrl,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: env.KEYCLOAK_CLIENT_ID,
        client_secret: env.KEYCLOAK_CLIENT_SECRET,
        redirect_uri: redirectUri
      }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }
    );

    const { id_token } = tokenRes.data;
    if (!id_token) {
      return res.status(400).json({ message: 'No id_token from Keycloak' });
    }

    // Decode ID token without verifying signature for brevity in demo.
    // In a real system you should validate the JWT using Keycloak's public keys.
    const [, payloadB64] = id_token.split('.');
    const payloadJson = Buffer.from(payloadB64, 'base64').toString('utf8');
    const payload = JSON.parse(payloadJson);

    const email = payload.email;
    const sub = payload.sub;

    if (!email) {
      return res.status(400).json({ message: 'Email not present in ID token' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      const userCount = await User.countDocuments();
      const role = userCount === 0 ? ROLES.ADMIN : ROLES.USER;
      user = await User.create({
        email,
        passwordHash: 'oauth-no-password',
        role,
        oauthProvider: 'keycloak',
        oauthId: sub
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    user.refreshTokenHash = await hashRefreshToken(refreshToken);
    await user.save();

    await LoginActivity.create({
      user: user._id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'] || 'unknown',
      success: true,
      method: 'keycloak'
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      secure: false
    });

    // For a SPA, easiest is to redirect back to frontend with tokens in URL fragment,
    // then frontend reads them and stores in memory/localStorage.
    const frontendOrigin =
      req.headers.origin && /^http:\/\/localhost:\d+$/.test(req.headers.origin)
        ? req.headers.origin
        : env.CLIENT_ORIGIN;

    const frontendRedirect = `${frontendOrigin}/oauth/callback#accessToken=${encodeURIComponent(
      accessToken
    )}&email=${encodeURIComponent(email)}&role=${encodeURIComponent(user.role)}`;

    res.redirect(frontendRedirect);
  } catch (err) {
    console.error('Keycloak callback error:', err.response?.data || err.message);
    return res.status(500).json({ message: 'Failed to exchange code with Keycloak' });
  }
}

module.exports = {
  keycloakLogin,
  keycloakCallback
};

