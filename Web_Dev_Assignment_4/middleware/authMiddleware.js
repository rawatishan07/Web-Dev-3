const jwt = require('jsonwebtoken');

/**
 * Parse a named cookie value from the raw Cookie header without external dependencies.
 */
const extractTokenFromCookie = (cookieHeader, cookieName = 'token') => {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';');
  for (const part of cookies) {
    const [name, ...rest] = part.trim().split('=');
    if (name === cookieName) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
};

/**
 * Extract JWT from either "Authorization: Bearer <token>" header or "token" cookie.
 */
const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return extractTokenFromCookie(req.headers.cookie, 'token');
};

/**
 * Verify JWT and attach decoded user payload to req.user.
 */
const verifyToken = (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

/**
 * Role-Based Access Control (RBAC): allow only users with one of the specified roles.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }
    return next();
  };
};

module.exports = {
  extractTokenFromCookie,
  verifyToken,
  authorizeRoles,
};
