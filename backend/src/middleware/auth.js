import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const TOKEN_COOKIE_NAME = 'oaktech_token';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      username: admin.username,
      role: 'admin',
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.[TOKEN_COOKIE_NAME]) {
    return req.cookies[TOKEN_COOKIE_NAME];
  }
  return null;
}

export function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Please sign in.' });
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (!payload || payload.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    const id = String(payload.sub || '').trim();
    if (!id) {
      return res.status(401).json({ error: 'Please sign in.' });
    }
    req.admin = {
      id,
      username: String(payload.username || 'Admin'),
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}

export function cookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}
