const fs = require('fs');
const https = require('https');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const connectDB = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

async function startServer() {
  await connectDB();

  const app = express();

  // Basic security & parsing middleware
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow same-origin/non-browser requests
        if (!origin) return cb(null, true);

        // Allow configured client origin
        if (origin === env.CLIENT_ORIGIN) return cb(null, true);

        // Dev-friendly: allow localhost on any port (e.g. Vite auto-increments if 5173 is taken)
        if (/^http:\/\/localhost:\d+$/.test(origin)) return cb(null, true);

        return cb(new Error(`CORS blocked for origin: ${origin}`));
      },
      credentials: true
    })
  );
  app.use(morgan('dev'));
  app.use(express.json());
  app.use(cookieParser());

  app.use('/api', routes);

  // Centralized error handler at the end
  app.use(errorHandler);

  if (env.ENABLE_MTLS) {
    // Demo-level mTLS using self-signed certs
    // In README we explain how to generate these certs with OpenSSL
    try {
      // Resolve certificate paths relative to backend directory
      const path = require('path');
      const certDir = path.resolve(__dirname, '..');
      const keyPath = path.resolve(certDir, env.MTLS_KEY_PATH.replace('./', ''));
      const certPath = path.resolve(certDir, env.MTLS_CERT_PATH.replace('./', ''));
      const caPath = path.resolve(certDir, env.MTLS_CA_PATH.replace('./', ''));

      // Verify certificates exist before reading
      if (!fs.existsSync(keyPath)) {
        throw new Error(`Server key not found at: ${keyPath}`);
      }
      if (!fs.existsSync(certPath)) {
        throw new Error(`Server certificate not found at: ${certPath}`);
      }
      if (!fs.existsSync(caPath)) {
        throw new Error(`CA certificate not found at: ${caPath}`);
      }

      const options = {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
        ca: fs.readFileSync(caPath),
        requestCert: true,
        // Strict mode: rejectUnauthorized=true requires valid client certs
        // Browser-friendly mode: rejectUnauthorized=false allows connections but still requests certs
        rejectUnauthorized: env.MTLS_STRICT
      };

      https.createServer(options, app).listen(env.PORT, () => {
        const mode = env.MTLS_STRICT ? 'strict' : 'browser-friendly';
        console.log(`mTLS-enabled HTTPS server running on port ${env.PORT} (${mode} mode)`);
        if (!env.MTLS_STRICT) {
          console.log('  Note: Browser-friendly mode allows connections without client certs for testing');
        }
      });
    } catch (error) {
      console.error('Failed to start mTLS server:', error.message);
      console.error('Falling back to plain HTTP. To use mTLS/HTTPS, generate/trust certs and fix MTLS_* paths in .env.');
      app.listen(env.PORT, () => {
        console.log(`HTTP server running on port ${env.PORT}`);
      });
    }
  } else {
    app.listen(env.PORT, () => {
      console.log(`HTTP server running on port ${env.PORT}`);
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

