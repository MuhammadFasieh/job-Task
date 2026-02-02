# Auth & Authorization Dashboard (Demo / Interview-ready)

Tech: **React + Node/Express + MongoDB**  
Auth: **JWT (access token) + refresh cookie**, plus **Keycloak OAuth2/OIDC**  
Security demo: **basic mTLS** (self-signed certificates)

## Folder structure

- `backend/`: Express API + MongoDB models  
- `frontend/`: React SPA (Vite)  
- `docker-compose.keycloak.yml`: local Keycloak

## Backend architecture (what to explain in interview)

- **Routes**
  - `POST /api/auth/signup` – local signup (bcrypt hash)
  - `POST /api/auth/login` – local login
  - `GET /api/auth/me` – protected; returns `req.user`
  - `GET /api/auth/keycloak/login` – redirects to Keycloak
  - `GET /api/auth/keycloak/callback` – exchanges code, creates/links user, issues JWT
  - `GET /api/admin/users` – **admin only** list users
  - `PATCH /api/admin/users/:userId/role` – **admin only** assign roles
  - `GET /api/admin/login-activity` – **admin only** recent login activity

- **Middleware**
  - `authenticate` – verifies access token (JWT) and sets `req.user`
  - `requireRole(...)` / `requireAdmin` – RBAC gatekeeping

- **Models**
  - `User` – email, bcrypt hash, role, refresh token hash, oauth provider
  - `LoginActivity` – records success/failure + method + ip/agent

## Run locally (MongoDB required)

### 1) Backend

From `backend/`:

```bash
npm install
```

Create env file:
- workspace ignore rules may block `.env*` creation
- use `backend/env.example` as reference and create `backend/.env` manually

Then start:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

### 2) Frontend

From `frontend/`:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Roles & RBAC

Roles are: `admin`, `manager`, `user`.

Demo behavior: the **first** locally signed-up user is automatically `admin` (to make the demo self-contained).

## Keycloak OAuth (demo)

### Start Keycloak

```bash
docker compose -f docker-compose.keycloak.yml up
```

Then open Keycloak at `http://localhost:8080` and log in:
- username: `admin`
- password: `admin`

### Minimal Keycloak setup steps

In the Keycloak UI:
- Create realm: `demo-realm`
- Create client: `auth-dashboard` (confidential)
  - Valid redirect URIs:
    - `http://localhost:5001/api/auth/keycloak/callback`
  - Web origins:
    - `http://localhost:5173`
- Copy client secret into backend env (`KEYCLOAK_CLIENT_SECRET`)

Now on the frontend login page, click **Login with Keycloak**.

> Note: `backend/src/controllers/oauth.controller.js` decodes `id_token` without signature verification for brevity. In production, validate the token using Keycloak JWKS.

## mTLS demo (self-signed, interview-friendly)

The server already supports mTLS when `ENABLE_MTLS=true` in env.
It will start an HTTPS server with:
- `requestCert: true`
- `rejectUnauthorized: true`

### Generate demo certs

**Recommended: Docker-based generation (simulates separate CA)**

To ensure certificates are generated in an isolated environment (simulating a separate Certificate Authority that doesn't run on the same PC):

```bash
./generate-certs-docker.sh
```

This will:
1. Build a Docker image with OpenSSL
2. Generate all certificates (CA, server, client) inside the container
3. Copy certificates to `backend/certs/` on the host

**Alternative: Direct OpenSSL generation**

Place generated files into `backend/certs/`:
- `ca.crt`
- `server.key`
- `server.crt`

Example OpenSSL commands:

```bash
# 1) CA
openssl genrsa -out ca.key 2048
openssl req -x509 -new -nodes -key ca.key -sha256 -days 365 -out ca.crt -subj "/CN=Demo-CA"

# 2) Server cert signed by CA
openssl genrsa -out server.key 2048
openssl req -new -key server.key -out server.csr -subj "/CN=localhost"
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out server.crt -days 365 -sha256
```

Or use the helper script:
```bash
./generate-certs.sh
```

Enable in backend env:

```bash
ENABLE_MTLS=true
MTLS_KEY_PATH=./certs/server.key
MTLS_CERT_PATH=./certs/server.crt
MTLS_CA_PATH=./certs/ca.crt
```

Restart backend. It will log **mTLS-enabled HTTPS server**.

### Testing mTLS quickly

For a true mTLS handshake you also need a **client cert** signed by the same CA and call the server with it (e.g., with `curl --cert client.crt --key client.key --cacert ca.crt https://localhost:5000/api/health`).

For interview/demo purposes, it’s usually enough to explain:
- Server requests a client cert (`requestCert`)
- Server rejects unauthenticated clients (`rejectUnauthorized`)
- CA establishes trust chain

