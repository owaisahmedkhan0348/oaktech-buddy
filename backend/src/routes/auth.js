import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import {
  field,
  getClientIp,
  isValidObjectId,
  verifyPasswordCompat,
} from '../lib/helpers.js';
import {
  cookieOptions,
  requireAdmin,
  signAdminToken,
  TOKEN_COOKIE_NAME,
} from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const username = field(req.body, 'username');
    const password = String(req.body?.password ?? '');
    const ip = getClientIp(req);

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentAttempts = await prisma.loginAttempt.count({
      where: {
        ipAddress: ip,
        attemptedAt: { gt: fifteenMinutesAgo },
      },
    });

    if (recentAttempts >= 5) {
      return res.status(429).json({
        error: 'Too many login attempts. Please wait 15 minutes.',
      });
    }

    const admin = username
      ? await prisma.admin.findFirst({
          where: { username: { equals: username, mode: 'insensitive' } },
        })
      : null;

    if (admin && (await verifyPasswordCompat(password, admin.passwordHash))) {
      await prisma.loginAttempt.deleteMany({ where: { ipAddress: ip } });
      const token = signAdminToken(admin);
      res.cookie(TOKEN_COOKIE_NAME, token, cookieOptions());
      return res.json({
        ok: true,
        token,
        admin: { id: admin.id, username: admin.username },
        username: admin.username,
      });
    }

    await prisma.loginAttempt.create({
      data: { ipAddress: ip, attemptedAt: new Date() },
    });

    return res.status(401).json({ error: 'Invalid username or password.' });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(TOKEN_COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.json({ ok: true });
});

router.get('/me', requireAdmin, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.admin?.id)) {
      return res.status(401).json({ error: 'Please sign in.' });
    }
    const admin = await prisma.admin.findUnique({
      where: { id: req.admin.id },
      select: { id: true, username: true },
    });
    if (!admin) {
      return res.status(401).json({ error: 'Please sign in.' });
    }
    res.json({ id: admin.id, username: admin.username });
  } catch (err) {
    next(err);
  }
});

export default router;
