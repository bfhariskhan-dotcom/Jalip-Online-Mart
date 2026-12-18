import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type {Request, Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_UID = '5GNOYoFIQaRl2L5TnRDWHtSvYjR2';
const FIREBASE_PROJECT_ID = 'jaliptraders-1e979';
const CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: {certs: Record<string, string>; expiresAt: number} | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }
  const res = await fetch(CERTS_URL);
  if (!res.ok) {
    throw new Error('Failed to fetch Google public certificates');
  }
  const cacheControl = res.headers.get('cache-control') || '';
  const match = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = match ? Number(match[1]) * 1000 : 3600 * 1000;
  const certs = (await res.json()) as Record<string, string>;
  cachedCerts = {certs, expiresAt: now + maxAgeMs};
  return certs;
}

function base64UrlDecode(str: string): Buffer {
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function verifyAdminFirebaseToken(token: string): Promise<string> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed token');
  }
  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token header');
  }
  const certs = await getGooglePublicCerts();
  const cert = certs[header.kid];
  if (!cert) {
    throw new Error('Unknown signing key');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const validSig = verifier.verify(cert, base64UrlDecode(signatureB64));
  if (!validSig) {
    throw new Error('Invalid token signature');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Invalid audience');
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error('Invalid issuer');
  }
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Token expired');
  }
  if (!payload.sub || payload.sub !== ADMIN_UID) {
    throw new Error('Unauthorized UID');
  }

  return payload.sub;
}

const BUNDLED_CATEGORY_IDS = [
  'beauty-creams',
  'cosmetics',
  'baby-care',
  'hosiery-gifts',
  'tailoring-lace',
  'general-store',
];

let sitemapCache: {xml: string; expiresAt: number} | null = null;

function getRequestBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured) && !configured.includes('MY_APP_URL')) {
    return configured;
  }
  const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim();
  const proto = forwardedProto || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim() || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const LEGACY_DUMMY_PRODUCT_IDS = new Set<string>([
  'bc-01', 'bc-02', 'bc-03', 'bc-04', 'bc-05',
  'cs-01', 'cs-02', 'cs-03', 'cs-04', 'cs-05',
  'co-01', 'co-02', 'co-03', 'co-04', 'co-05',
  'bb-01', 'bb-02', 'bb-03', 'bb-04', 'bb-05',
  'hg-01', 'hg-02', 'hg-03', 'hg-04', 'hg-05',
  'tl-01', 'tl-02', 'tl-03', 'tl-04', 'tl-05',
  'gs-01', 'gs-02', 'gs-03', 'gs-04', 'gs-05',
  'prod_1797520536370_ewnuwg',
]);

async function fetchFirestoreSitemapEntries(): Promise<{
  categoryIds: string[];
  productSlugs: string[];
}> {
  const categoryIds = new Set<string>(BUNDLED_CATEGORY_IDS);
  const productSlugs = new Set<string>();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const [prodRes, catRes] = await Promise.all([
      fetch(
        `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/products?pageSize=500`,
        {signal: controller.signal},
      ),
      fetch(
        `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/categories?pageSize=100`,
        {signal: controller.signal},
      ),
    ]);
    clearTimeout(timeoutId);

    if (prodRes.ok) {
      const prodJson = (await prodRes.json()) as {
        documents?: Array<{name?: string; fields?: {slug?: {stringValue?: string}}}>;
      };
      for (const doc of prodJson.documents || []) {
        const docId = doc.name?.split('/').pop() || '';
        if (LEGACY_DUMMY_PRODUCT_IDS.has(docId)) continue;
        const slug = doc.fields?.slug?.stringValue?.trim();
        if (slug) productSlugs.add(slug);
      }
    }

    if (catRes.ok) {
      const catJson = (await catRes.json()) as {
        documents?: Array<{
          fields?: {id?: {stringValue?: string}; parentId?: {stringValue?: string}};
        }>;
      };
      for (const doc of catJson.documents || []) {
        const id = doc.fields?.id?.stringValue?.trim();
        const parentId = doc.fields?.parentId?.stringValue?.trim();
        if (id && id !== 'all') {
          categoryIds.add(parentId ? `${parentId}/${id}` : id);
        }
      }
    }
  } catch {
    // Fall back gracefully
  }

  return {
    categoryIds: Array.from(categoryIds),
    productSlugs: Array.from(productSlugs),
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '25mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getRequestBaseUrl(req);
    const lines = [
      'User-agent: *',
      'Allow: /',
      'Allow: /shop',
      'Allow: /shop/category/',
      'Allow: /product/',
      'Allow: /services',
      'Allow: /about',
      'Allow: /contact',
      'Disallow: /admin',
      'Disallow: /checkout',
      'Disallow: /api/',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ];
    res.type('text/plain').send(lines.join('\n'));
  });

  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getRequestBaseUrl(req);
    const now = Date.now();
    if (sitemapCache && sitemapCache.expiresAt > now && sitemapCache.xml.includes(baseUrl)) {
      res.type('application/xml').send(sitemapCache.xml);
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const {categoryIds, productSlugs} = await fetchFirestoreSitemapEntries();

    const staticUrls = [
      {loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily'},
      {loc: `${baseUrl}/shop`, priority: '0.9', changefreq: 'daily'},
      {loc: `${baseUrl}/services`, priority: '0.8', changefreq: 'weekly'},
      {loc: `${baseUrl}/about`, priority: '0.7', changefreq: 'monthly'},
      {loc: `${baseUrl}/contact`, priority: '0.8', changefreq: 'monthly'},
    ];

    const categoryUrls = categoryIds.map((id) => ({
      loc: `${baseUrl}/shop/category/${encodeURIComponent(id)}`,
      priority: '0.85',
      changefreq: 'daily',
    }));

    const productUrls = productSlugs.map((slug) => ({
      loc: `${baseUrl}/product/${encodeURIComponent(slug)}`,
      priority: '0.8',
      changefreq: 'weekly',
    }));

    const allUrls = [...staticUrls, ...categoryUrls, ...productUrls];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...allUrls.map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
      ),
      '</urlset>',
    ].join('\n');

    sitemapCache = {xml, expiresAt: now + 5 * 60 * 1000};
    res.type('application/xml').send(xml);
  });

  app.post('/api/upload-image', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        res.status(401).json({error: 'Missing authorization token.'});
        return;
      }

      try {
        await verifyAdminFirebaseToken(token);
      } catch {
        res.status(403).json({error: 'Admin verification failed.'});
        return;
      }

      const apiKey = process.env.IMGBB_API_KEY?.trim();
      if (!apiKey) {
        res.status(500).json({
          error:
            'IMGBB_API_KEY is not configured in server secrets. Add IMGBB_API_KEY in Settings -> Secrets or paste an image URL directly.',
        });
        return;
      }

      const {imageBase64, name} = req.body as {imageBase64?: string; name?: string};
      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({error: 'Image payload is required.'});
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      const form = new URLSearchParams();
      form.append('key', apiKey);
      form.append('image', cleanBase64);
      if (name && typeof name === 'string') {
        form.append('name', name.slice(0, 80));
      }

      const imgbbRes = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: form.toString(),
      });

      const imgbbRaw = await imgbbRes.text();
      let imgbbJson: {
        success?: boolean;
        data?: {url?: string; display_url?: string; delete_url?: string};
        error?: {message?: string};
      } = {};
      try {
        imgbbJson = JSON.parse(imgbbRaw) as typeof imgbbJson;
      } catch {
        res.status(502).json({
          error: 'ImgBB returned a non-JSON response. Please verify IMGBB_API_KEY and try again.',
        });
        return;
      }

      if (!imgbbRes.ok || !imgbbJson.success || !imgbbJson.data?.display_url) {
        res.status(502).json({
          error: imgbbJson.error?.message || 'ImgBB upload failed.',
        });
        return;
      }

      res.json({
        url: imgbbJson.data.display_url || imgbbJson.data.url,
        deleteUrl: imgbbJson.data.delete_url || '',
      });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({error: 'Unexpected image upload failure.'});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
