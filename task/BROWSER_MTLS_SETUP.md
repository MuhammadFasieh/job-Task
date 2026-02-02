# Browser mTLS Setup Guide

## Current Issue: `ERR_CERT_AUTHORITY_INVALID`

Browsers show this error because the self-signed CA certificate is not trusted. You need to install and trust the CA certificate.

## Solution Options

### Option 1: Trust CA Certificate in macOS (Recommended for Testing)

1. **Open Keychain Access** (Applications > Utilities > Keychain Access)

2. **Import the CA Certificate**:
   - File > Import Items
   - Select `backend/certs/ca.crt`
   - Choose "login" keychain

3. **Trust the Certificate**:
   - Find "Demo-CA" in the Certificates category
   - Double-click it
   - Expand "Trust" section
   - Set "When using this certificate" to "Always Trust"
   - Close and enter your password

4. **Import Client Certificate** (for mTLS):
   - File > Import Items
   - Select `backend/certs/client.crt` and `backend/certs/client.key`
   - Choose "login" keychain
   - When prompted, select "login" as the keychain

5. **Restart your browser** to pick up the certificate changes

6. **When visiting `https://localhost:5001`**, the browser may prompt you to select a certificate - choose the client certificate

### Option 2: Use Chrome with Ignore Certificate Errors (Development Only)

⚠️ **Warning: This is insecure and should only be used for local testing**

```bash
# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --ignore-certificate-errors --user-data-dir=/tmp/chrome_dev

# Or set Chrome flag:
# chrome://flags/#allow-insecure-localhost
```

### Option 3: Use Firefox Developer Settings

1. Go to `about:config`
2. Search for `security.tls.insecure_fallback_hosts`
3. Add `localhost`
4. Search for `security.tls.version.min`
5. Set to `3` (TLS 1.2) if needed

## Server Configuration

The server now supports two modes:

### Strict Mode (Default)
```bash
MTLS_STRICT=true  # or omit (defaults to true)
```
- Requires valid client certificates
- Best for API testing with curl

### Browser-Friendly Mode (For Browser Testing)
```bash
MTLS_STRICT=false
```
- Still requests client certificates
- Allows connections without valid client certs (less secure, for demo only)
- Better for browser testing

**Current Configuration:** `MTLS_STRICT=false` (set in `.env`)

## Testing

1. **Restart backend server** after changing `MTLS_STRICT`:
   ```bash
   cd backend
   npm run dev
   ```

2. **After trusting the CA certificate**, visit `https://localhost:5001` in your browser
   - You may see a certificate selection prompt
   - Select the client certificate

3. **The frontend should now work** without `ERR_CERT_AUTHORITY_INVALID`

## Alternative: Quick Test Without Browser

If browser setup is complex, test mTLS using curl (which works perfectly):

```bash
./test-mtls.sh
```

This demonstrates that mTLS is working correctly.
