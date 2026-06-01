import { Request, Response, NextFunction } from 'express';

/**
 * Simple double-submit CSRF middleware.
 * - Checks that for state-changing requests (POST/PUT/PATCH/DELETE)
 *   the `x-xsrf-token` header matches the `XSRF-TOKEN` cookie.
 * - Public endpoints like /auth/login and /auth/refresh should be allowed without CSRF
 */
const csrfMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const method = req.method.toUpperCase();

  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return next();
  }

  // Allow health and auth endpoints to be exempted
  const path = req.path || '';
  if (path.startsWith('/api/') && (path.includes('/auth/login') || path.includes('/auth/register') || path.includes('/auth/refresh') || path.includes('/auth/forgot-password') || path.includes('/auth/reset-password') || path.includes('/students/'))) {
    return next();
  }

  const cookieToken = req.cookies?.['XSRF-TOKEN'];
  const headerToken = req.header('x-xsrf-token') || req.header('x-csrf-token');

  // Also allow requests without XSRF-TOKEN cookie (first-time requests)
  if (!cookieToken) {
    return next();
  }

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ success: false, message: 'Invalid CSRF token' });
  }

  return next();
};

export default csrfMiddleware;
