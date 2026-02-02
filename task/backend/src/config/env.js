// Centralized environment variable loading and defaults
// In a real app you would validate these with a schema (e.g. zod/joi)

require('dotenv').config();

const env = {
  // Keep backend aligned with the frontend default (AuthContext uses :5001)
  PORT: process.env.PORT || 5001,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/auth_dashboard',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  // OAuth / Keycloak placeholders – filled in later in OAuth section
  KEYCLOAK_BASE_URL: process.env.KEYCLOAK_BASE_URL || 'http://localhost:8080',
  KEYCLOAK_REALM: process.env.KEYCLOAK_REALM || 'demo-realm',
  KEYCLOAK_CLIENT_ID: process.env.KEYCLOAK_CLIENT_ID || 'auth-dashboard',
  KEYCLOAK_CLIENT_SECRET: process.env.KEYCLOAK_CLIENT_SECRET || 'replace-me',
  // Demo-only mTLS toggles
  // Default OFF so local dev works over plain HTTP unless explicitly enabled.
  ENABLE_MTLS: process.env.ENABLE_MTLS === 'true',
  MTLS_KEY_PATH: process.env.MTLS_KEY_PATH || './certs/server.key',
  MTLS_CERT_PATH: process.env.MTLS_CERT_PATH || './certs/server.crt',
  MTLS_CA_PATH: process.env.MTLS_CA_PATH || './certs/ca.crt',
  // For browser testing: set to false to allow connections without valid client certs
  // Still requests certs but doesn't reject unauthorized (less secure, for demo only)
  MTLS_STRICT: process.env.MTLS_STRICT !== 'false' // defaults to true (strict)
};

module.exports = env;

