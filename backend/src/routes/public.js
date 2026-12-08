import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import {
  field,
  formatService,
  formatSoftware,
  validUrlOrEmpty,
} from '../lib/helpers.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getSettingsMap() {
  const rows = await prisma.websiteSetting.findMany();
  const map = {};
  for (const row of rows) {
    map[row.settingKey] = row.settingValue || '';
  }
  return map;
}

router.get('/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    next(err);
  }
});

router.get('/site', async (_req, res, next) => {
  try {
    const [settingsMap, softwareCount, serviceCategories] = await Promise.all([
      getSettingsMap(),
      prisma.software.count({ where: { isPublished: true } }),
      prisma.service.findMany({
        where: { isPublished: true, categoryId: { not: null } },
        distinct: ['categoryId'],
        select: { categoryId: true },
      }),
    ]);

    res.json({
      settings: {
        siteTitle: settingsMap.site_title || 'OakTech Buddy',
        tagline:
          settingsMap.tagline ||
          'Software Resources & Professional IT Solutions',
        footerText:
          settingsMap.footer_text ||
          'Software Resources & Professional IT Solutions',
        businessEmail: settingsMap.business_email || '',
        whatsappNumber: settingsMap.whatsapp_number || '',
        officeAddress: settingsMap.office_address || '',
        facebookUrl: settingsMap.facebook_url || '',
        instagramUrl: settingsMap.instagram_url || '',
        linkedinUrl: settingsMap.linkedin_url || '',
        youtubeUrl: settingsMap.youtube_url || '',
      },
      stats: {
        software: softwareCount,
        serviceAreas: serviceCategories.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/software', async (req, res, next) => {
  try {
    const q = field(req.query, 'q').toLowerCase();
    const category = field(req.query, 'category');

    const [items, categories] = await Promise.all([
      prisma.software.findMany({
        where: { isPublished: true },
        include: { category: true },
      }),
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
    ]);

    items.sort((a, b) => {
      const catCmp = (a.category?.name || '').localeCompare(b.category?.name || '');
      if (catCmp !== 0) return catCmp;
      return a.name.localeCompare(b.name);
    });

    const filtered = items
      .map(formatSoftware)
      .filter((item) => {
        const matchesQ =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.shortDescription.toLowerCase().includes(q);
        const matchesCat = !category || item.categoryName === category;
        return matchesQ && matchesCat;
      });

    res.json({
      software: filtered,
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/software/:id', async (req, res, next) => {
  try {
    const rawId = String(req.params.id || '').trim();
    const numericId = Number(rawId);
    const where =
      Number.isInteger(numericId) && numericId > 0
        ? { id: numericId, isPublished: true }
        : { slug: rawId, isPublished: true };

    const row = await prisma.software.findFirst({
      where,
      include: { category: true },
    });

    if (!row) {
      return res.status(404).json({ error: 'Software not found.' });
    }

    res.json({ software: formatSoftware(row) });
  } catch (err) {
    next(err);
  }
});

router.get('/software/:id/download', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(404).json({ error: 'Software not found.' });
    }

    const row = await prisma.software.findUnique({
      where: { id },
      select: { name: true, downloadUrl: true, isPublished: true },
    });

    if (!row || !row.isPublished) {
      return res.status(404).json({ error: 'Software not found.' });
    }
    if (!row.downloadUrl) {
      return res.status(404).json({
        error: 'Download link has not been configured yet. Please check back later.',
      });
    }
    if (!validUrlOrEmpty(row.downloadUrl)) {
      return res.status(500).json({ error: 'Invalid download URL configuration.' });
    }

    res.json({ url: row.downloadUrl, name: row.name });
  } catch (err) {
    next(err);
  }
});

router.get('/services', async (_req, res, next) => {
  try {
    const items = await prisma.service.findMany({
      where: { isPublished: true },
      include: { category: true },
    });

    items.sort((a, b) => {
      const catCmp = (a.category?.name || '').localeCompare(b.category?.name || '');
      if (catCmp !== 0) return catCmp;
      return a.title.localeCompare(b.title);
    });

    res.json({ services: items.map(formatService) });
  } catch (err) {
    next(err);
  }
});

router.post('/enquiries', async (req, res, next) => {
  try {
    const name = field(req.body, 'name');
    const email = field(req.body, 'email');
    const phone = field(req.body, 'phone');
    const service = field(req.body, 'service') || field(req.body, 'serviceRequired');
    const message = field(req.body, 'message');

    if (!name || !EMAIL_RE.test(email) || !message) {
      return res.status(400).json({
        error: 'Please enter your name, a valid email address and a message.',
      });
    }
    if (
      name.length > 120 ||
      email.length > 190 ||
      phone.length > 40 ||
      service.length > 160 ||
      message.length > 5000
    ) {
      return res.status(400).json({ error: 'One of the fields is too long.' });
    }

    const created = await prisma.enquiry.create({
      data: {
        name,
        email,
        phone: phone || null,
        serviceRequired: service || null,
        message,
        status: 'pending',
        createdAt: new Date(),
      },
    });

    res.status(201).json({
      ok: true,
      id: created.id,
      message: 'Thank you. Your enquiry has been submitted successfully.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
