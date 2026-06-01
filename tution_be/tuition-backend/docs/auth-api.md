# Authentication API Contract

Base path: `/api/v1/auth`

Cookies set by server:
- `access_token` (HttpOnly, Secure in production, SameSite=Lax) — short-lived JWT (e.g., 15 minutes)
- `refresh_token` (HttpOnly, Secure in production, SameSite=Lax) — long-lived JWT (e.g., 7 days)
- `XSRF-TOKEN` (NOT HttpOnly) — CSRF token to be read by client and sent in `x-xsrf-token` header

CSRF protection: For state-changing requests (POST/PUT/PATCH/DELETE) the client must send header `x-xsrf-token` equal to the `XSRF-TOKEN` cookie value.

Endpoints

- POST /auth/login
  - Body: { email, password }
  - Response: { user }
  - Side-effect: sets `access_token`, `refresh_token`, `XSRF-TOKEN` cookies

- POST /auth/register
  - Body: { email, password, firstName, lastName, phoneNumber? }
  - Response: { user }
  - Side-effect: creates user and returns basic auth result (may set cookies depending on flow)

- POST /auth/refresh
  - Body (optional): { refreshToken }
  - Preferred: send refresh token via cookie `refresh_token`
  - Response: { user }
  - Side-effect: sets new `access_token`, `refresh_token`, and `XSRF-TOKEN`

- POST /auth/logout
  - Authenticated (access token via cookie or Authorization header)
  - Clears auth cookies and invalidates current refresh token server-side

- POST /auth/logout-all
  - Authenticated
  - Clears auth cookies and invalidates all refresh tokens for the account (logout on all devices)

- POST /auth/forgot-password
  - Body: { email }
  - Response: { success, message, resetToken? }
  - Note: In production the reset token should be emailed; the API returns a token for development/testing only

- POST /auth/reset-password
  - Body: { email, newPassword, resetToken }
  - Response: { success, message }

Security Notes
- `access_token` and `refresh_token` are HttpOnly cookies to mitigate XSS theft.
- `XSRF-TOKEN` is a non-HttpOnly cookie used for double-submit CSRF protection; the server validates that `x-xsrf-token` header equals the cookie value.
- All cookies are set with `SameSite=Lax` by default; use `Strict` or set domain according to deployment.
- Role-based authorization is supported via `RolesGuard` and `JwtAuthGuard` in the codebase.

Failure Modes
- If refresh token is missing or invalid, `/auth/refresh` returns 401; client should redirect to login.
- If CSRF header missing or mismatched on state-changing requests, server returns 403.

Package manager
- This project uses `yarn`. To install dependencies in the backend run:

```bash
cd tution_be/tuition-backend
yarn install
```

Start (development):

```bash
yarn dev
```
