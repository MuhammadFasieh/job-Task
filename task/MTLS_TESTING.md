# mTLS Testing Guide

## Setup Complete ✅

mTLS has been enabled in the backend:
- `ENABLE_MTLS=true` in `backend/.env`
- Certificates generated in `backend/certs/`
- Frontend updated to use HTTPS URLs

### Certificate Generation

**Recommended: Docker-based generation**
```bash
./generate-certs-docker.sh
```

This generates certificates in an isolated Docker container, simulating a separate Certificate Authority environment. This ensures the same PC doesn't sign the certificate it generated.

**Alternative: Direct generation**
```bash
./generate-certs.sh
```

## Testing with curl (Recommended)

The easiest way to test mTLS is using curl with the client certificate:

### 1. Start the backend server:
```bash
cd backend
npm run dev
```

You should see: `mTLS-enabled HTTPS server running on port 5001`

### 2. Run the test script:
```bash
./test-mtls.sh
```

### 3. Manual curl commands:

**Without client certificate (should fail with certificate required error):**
```bash
curl -k https://localhost:5001/api/auth/me
```

**With client certificate (should work):**
```bash
curl --cert backend/certs/client.crt \
     --key backend/certs/client.key \
     --cacert backend/certs/ca.crt \
     https://localhost:5001/api/auth/me
```

**Test signup endpoint:**
```bash
curl --cert backend/certs/client.crt \
     --key backend/certs/client.key \
     --cacert backend/certs/ca.crt \
     -X POST \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test123"}' \
     https://localhost:5001/api/auth/signup
```

## Browser Testing ⚠️

**Important:** Browser-based mTLS testing is complex because:

1. **Self-signed certificates**: Browsers will show security warnings for self-signed CA certificates
2. **Client certificate selection**: Browsers need client certificates installed and configured
3. **CORS with HTTPS**: The frontend (HTTP on port 5173) may have CORS issues with HTTPS backend

### Options for Browser Testing:

#### Option 1: Trust the CA Certificate
1. Open Keychain Access (macOS) or Certificate Manager
2. Import `backend/certs/ca.crt` and mark it as "Always Trust"
3. Import `backend/certs/client.crt` as a client certificate
4. When visiting `https://localhost:5001`, the browser will prompt for a certificate

#### Option 2: Configure Axios to Accept Self-Signed Certs
Update `frontend/src/context/AuthContext.jsx` to configure axios:
```javascript
import https from 'https';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  httpsAgent: new https.Agent({
    rejectUnauthorized: false // Accept self-signed certs (dev only!)
  })
});
```

**Note:** This still won't solve the client certificate requirement. Browsers must have client certs installed.

#### Option 3: Make mTLS Optional for Browsers (Demo Mode)
Modify `backend/src/server.js` to use `rejectUnauthorized: false` which requests certificates but doesn't reject connections without them. However, this reduces security.

## Current Configuration

- **Backend**: HTTPS with mTLS on port 5001
- **Frontend**: HTTP on port 5173 (connecting to HTTPS backend)
- **Certificates**: Self-signed, valid for 1 year

## Recommended Testing Flow

1. **API Testing**: Use `curl` with the test script (easiest)
2. **Integration Testing**: Use Postman or similar tools that support client certificates
3. **Browser Testing**: For production-like testing, use properly signed certificates from a CA

## Files Generated

- `backend/certs/ca.crt` - Certificate Authority
- `backend/certs/ca.key` - CA private key
- `backend/certs/server.crt` - Server certificate
- `backend/certs/server.key` - Server private key
- `backend/certs/client.crt` - Client certificate (for testing)
- `backend/certs/client.key` - Client private key (for testing)
