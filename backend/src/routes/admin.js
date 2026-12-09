import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import {
  field,
  formatEnquiry,
  formatService,
  formatSoftware,
  isValidObjectId,
  parsePublishedFlag,
  SETTING_LABELS,
  slugify,
  validUrlOrEmpty,
  verifyPasswordCompat,
} from '../lib/helpers.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadLogo } from '../middleware/upload.js';

const router = Router();
router.use(requireAdmin);

async function removeLocalUpload(logoPath) {
  if (!logoPath || !String(logoPath).startsWith('uploads/')) return;
  const fileName = path.basename(String(logoPath));
  const fullPath = path.join(env.uploadDir, fileName);
  await fs.unlink(fullPath).catch(() => {});
}

async function cleanupFailedUpload(file) {
  if (file?.path) {
    await fs.unlink(file.path).catch(() => {});
  }
}

function resolveUploadedLogo(file) {
  if (!file) return '';
  if (file.buffer) {
    const mime = file.mimetype || 'image/png';
    return `data:${mime};base64,${file.buffer.toString('base64')}`;
  }
  return file.filename ? `uploads/${file.filename}` : '';
}

async function handleSaveSoftware(req, res, next, overrideId = null) {
  try {
    const body = req.body || {};
    const id = overrideId ?? (field(body, 'id') || null);
    const name = field(body, 'name');
    const shortDescription =
      field(body, 'short_description') || field(body, 'shortDescription');
    const categoryIdRaw =
      field(body, 'category_id') || field(body, 'categoryId');
    const downloadUrl =
      field(body, 'download_url') || field(body, 'downloadUrl');
    const youtubeUrl = field(body, 'youtube_url') || field(body, 'youtubeUrl');
    const introduction = field(body, 'introduction');
    const installationGuide =
      field(body, 'installation_guide') || field(body, 'installationGuide');

    if (id && !isValidObjectId(id)) {
      await cleanupFailedUpload(req.file);
      return res.status(400).json({ error: 'Invalid software ID.' });
    }
    if (!name || !validUrlOrEmpty(downloadUrl) || !validUrlOrEmpty(youtubeUrl)) {
      await cleanupFailedUpload(req.file);
      return res
        .status(400)
        .json({ error: 'Enter a name and valid http/https URLs.' });
    }
    if (name.length > 160) {
      await cleanupFailedUpload(req.file);
      return res.status(400).json({ error: 'Software name is too long.' });
    }

    const newLogo = resolveUploadedLogo(req.file);
    const slug = slugify(name);
    const isPublished = parsePublishedFlag(body);
    const categoryId = isValidObjectId(categoryIdRaw) ? categoryIdRaw : null;

    if (id) {
      const existing = await prisma.software.findUnique({ where: { id } });
      if (!existing) {
        await cleanupFailedUpload(req.file);
        return res.status(404).json({ error: 'Software not found.' });
      }
      const updated = await prisma.software.update({
        where: { id },
        data: {
          categoryId,
          name,
          slug,
          shortDescription,
          introduction,
          installationGuide,
          downloadUrl,
          youtubeUrl,
          isPublished,
          ...(newLogo ? { logo: newLogo } : {}),
        },
        include: { category: true },
      });
      if (newLogo && existing.logo && existing.logo !== newLogo) {
        await removeLocalUpload(existing.logo);
      }
      return res.json({
        ok: true,
        message: 'Software saved.',
        software: formatSoftware(updated),
      });
    }

    const created = await prisma.software.create({
      data: {
        categoryId,
        name,
        slug,
        shortDescription,
        introduction,
        installationGuide,
        downloadUrl,
        youtubeUrl,
        isPublished,
        logo: newLogo || null,
      },
      include: { category: true },
    });

    return res.status(201).json({
      ok: true,
      message: 'Software saved.',
      software: formatSoftware(created),
    });
  } catch (err) {
    await cleanupFailedUpload(req.file);
    next(err);
  }
}

router.get('/stats', async (req, res, next) => {
  try {
    const [software, services, categories, enquiries] = await Promise.all([
      prisma.software.count(),
      prisma.service.count(),
      prisma.category.count(),
      prisma.enquiry.count(),
    ]);

    res.json({
      username: req.admin.username,
      counts: [
        { label: 'Software', count: software },
        { label: 'IT Services', count: services },
        { label: 'Categories', count: categories },
        { label: 'Website Enquiries', count: enquiries },
      ],
    });
  } catch (err) {
    next(err);
  }
});

router.get('/software', async (_req, res, next) => {
  try {
    const [items, categories] = await Promise.all([
      prisma.software.findMany({
        include: { category: true },
        orderBy: { id: 'desc' },
      }),
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
    ]);

    res.json({
      software: items.map(formatSoftware),
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/software', uploadLogo.single('logo'), (req, res, next) =>
  handleSaveSoftware(req, res, next, null)
);

router.put('/software/:id', uploadLogo.single('logo'), (req, res, next) => {
  const id = String(req.params.id || '').trim();
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid software ID.' });
  }
  return handleSaveSoftware(req, res, next, id);
});

router.delete('/software/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Missing software.' });
    }
    const existing = await prisma.software.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Software not found.' });
    }
    await prisma.software.delete({ where: { id } });
    await removeLocalUpload(existing.logo);
    res.json({ ok: true, message: 'Software deleted.' });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (_req, res, next) => {
  try {
    const [items, categories] = await Promise.all([
      prisma.service.findMany({ include: { category: true } }),
      prisma.serviceCategory.findMany({ orderBy: { name: 'asc' } }),
    ]);

    items.sort((a, b) => {
      const catCmp = (a.category?.name || '').localeCompare(b.category?.name || '');
      if (catCmp !== 0) return catCmp;
      return a.title.localeCompare(b.title);
    });

    res.json({
      services: items.map(formatService),
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
    });
  } catch (err) {
    next(err);
  }
});

async function handleSaveService(req, res, next, overrideId = null) {
  try {
    const body = req.body || {};
    const id = overrideId ?? (field(body, 'id') || null);
    const title = field(body, 'title');
    const description = field(body, 'description');
    const categoryIdRaw =
      field(body, 'category_id') || field(body, 'categoryId');

    if (id && !isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid service ID.' });
    }
    if (!title) {
      return res.status(400).json({ error: 'Enter a service title.' });
    }
    if (title.length > 190) {
      return res.status(400).json({ error: 'Service title is too long.' });
    }

    const categoryId = isValidObjectId(categoryIdRaw) ? categoryIdRaw : null;
    const isPublished = parsePublishedFlag(body);

    if (id) {
      const existing = await prisma.service.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: 'Service not found.' });
      }
      const updated = await prisma.service.update({
        where: { id },
        data: { categoryId, title, description, isPublished },
        include: { category: true },
      });
      return res.json({
        ok: true,
        message: 'Service saved.',
        service: formatService(updated),
      });
    }

    const created = await prisma.service.create({
      data: { categoryId, title, description, isPublished },
      include: { category: true },
    });
    return res.status(201).json({
      ok: true,
      message: 'Service saved.',
      service: formatService(created),
    });
  } catch (err) {
    next(err);
  }
}

router.post('/services', (req, res, next) =>
  handleSaveService(req, res, next, null)
);

router.put('/services/:id', (req, res, next) => {
  const id = String(req.params.id || '').trim();
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid service ID.' });
  }
  return handleSaveService(req, res, next, id);
});

router.delete('/services/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Missing service.' });
    }
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    await prisma.service.delete({ where: { id } });
    res.json({ ok: true, message: 'Service deleted.' });
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries', async (_req, res, next) => {
  try {
    const items = await prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ enquiries: items.map(formatEnquiry) });
  } catch (err) {
    next(err);
  }
});

router.patch('/enquiries/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    const status = field(req.body, 'status', 'pending');
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Missing enquiry.' });
    }
    if (status !== 'pending' && status !== 'completed') {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    const updated = await prisma.enquiry.update({
      where: { id },
      data: { status },
    });
    res.json({
      ok: true,
      message: 'Enquiry updated.',
      enquiry: formatEnquiry(updated),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/enquiries/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Missing enquiry.' });
    }
    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    await prisma.enquiry.delete({ where: { id } });
    res.json({ ok: true, message: 'Enquiry deleted.' });
  } catch (err) {
    next(err);
  }
});

router.get('/settings', async (_req, res, next) => {
  try {
    const rows = await prisma.websiteSetting.findMany();
    const map = new Map(rows.map((r) => [r.settingKey, r.settingValue || '']));
    const values = {};
    for (const key of Object.keys(SETTING_LABELS)) {
      values[key] = map.get(key) ?? '';
    }
    res.json({ settings: values, labels: SETTING_LABELS });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const body = req.body || {};
    const values = {};
    const ops = [];
    for (const key of Object.keys(SETTING_LABELS)) {
      const value = field(body, key);
      values[key] = value;
      ops.push(
        prisma.websiteSetting.upsert({
          where: { settingKey: key },
          update: { settingValue: value },
          create: { settingKey: key, settingValue: value },
        })
      );
    }
    await Promise.all(ops);
    res.json({
      ok: true,
      message: 'Website settings saved.',
      settings: values,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/password', async (req, res, next) => {
  try {
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');

    if (!isValidObjectId(req.admin?.id)) {
      return res.status(401).json({ error: 'Please sign in.' });
    }
    if (!currentPassword || newPassword.length < 6) {
      return res.status(400).json({
        error: 'Enter your current password and a new password (min 6 characters).',
      });
    }

    const admin = await prisma.admin.findUnique({ where: { id: req.admin.id } });
    if (!admin || !(await verifyPasswordCompat(currentPassword, admin.passwordHash))) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash },
    });

    res.json({ ok: true, message: 'Admin password updated.' });
  } catch (err) {
    next(err);
  }
});

export default router;
