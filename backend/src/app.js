import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import multer from 'multer';
import { env } from './config/env.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';

const LOCAL_DEV_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  if (
    env.corsOrigins.includes('*') ||
    env.corsOrigins.some((allowed) => allowed.replace(/\/+$/, '') === normalized)
  ) {
    return true;
  }
  return env.nodeEnv !== 'production' && LOCAL_DEV_ORIGIN_RE.test(normalized);
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (isAllowedOrigin(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/uploads', express.static(env.uploadDir));

  app.get('/', (_req, res) => {
    res.json({ ok: true, service: 'OakTech Software Hub API' });
  });

  app.use('/api', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Unknown route.' });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Logo must be 2 MB or smaller.' });
      }
      return res.status(400).json({ error: 'Logo upload failed.' });
    }
    if (err?.message === 'Logo must be PNG, JPG, WEBP or SVG.') {
      return res.status(400).json({ error: err.message });
    }
    if (err?.message === 'Not allowed by CORS') {
      return res.status(403).json({ error: 'CORS origin not allowed.' });
    }
    console.error('OakTech API error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });

  return app;
}
