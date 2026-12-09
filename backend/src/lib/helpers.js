import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

export const SETTING_LABELS = {
  site_title: 'Website Title',
  tagline: 'Tagline',
  business_email: 'Business Email',
  whatsapp_number: 'WhatsApp Number',
  office_address: 'Office Address',
  facebook_url: 'Facebook URL',
  instagram_url: 'Instagram URL',
  linkedin_url: 'LinkedIn URL',
  youtube_url: 'YouTube URL',
  footer_text: 'Footer Text',
};

export function isValidObjectId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value.trim());
}

export function field(body, key, fallback = '') {
  const val = body?.[key];
  if (val === undefined || val === null) return fallback;
  return String(val).trim();
}

export function slugify(input) {
  const s = String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (s || `page-${crypto.randomBytes(3).toString('hex')}`).slice(0, 190);
}

export function validUrlOrEmpty(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeText(value) {
  let str = String(value || '');
  if (!str.includes('\n') && str.includes('\\n')) {
    str = str.replace(/\\n/g, '\n');
  }
  return str;
}

export function parsePublishedFlag(body) {
  const value = body?.isPublished ?? body?.is_published;
  if (value === undefined) return false;
  return (
    value === true ||
    value === 1 ||
    value === '1' ||
    value === 'on' ||
    value === 'true'
  );
}

export function formatSoftware(row) {
  return {
    id: row.id,
    categoryId: row.categoryId ?? null,
    categoryName: row.category?.name || '',
    name: row.name,
    slug: row.slug,
    shortDescription: row.shortDescription || '',
    introduction: normalizeText(row.introduction),
    installationGuide: normalizeText(row.installationGuide),
    downloadUrl: row.downloadUrl || '',
    youtubeUrl: row.youtubeUrl || '',
    logo: row.logo || '',
    isPublished: Boolean(row.isPublished),
    createdAt: row.createdAt ? row.createdAt.toISOString() : null,
  };
}

export function formatService(row) {
  return {
    id: row.id,
    categoryId: row.categoryId ?? null,
    categoryName: row.category?.name || '',
    title: row.title,
    description: row.description || '',
    isPublished: Boolean(row.isPublished),
  };
}

export function formatEnquiry(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    serviceRequired: row.serviceRequired || '',
    message: row.message,
    status: row.status || 'pending',
    createdAt: row.createdAt ? row.createdAt.toISOString() : '',
  };
}

export function verifyPasswordCompat(plainPassword, hash) {
  // PHP password_hash() produces $2y$... which is algorithmically identical to $2a$ in bcryptjs
  const normalizedHash = String(hash || '').replace(/^\$2y\$/, '$2a$');
  return bcrypt.compare(String(plainPassword || ''), normalizedHash);
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 45);
  }
  return String(req.ip || req.socket?.remoteAddress || 'unknown').slice(0, 45);
}
