import crypto from 'crypto';
import dotenv from 'dotenv';
import express, {Request, Response} from 'express';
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({limit: '25mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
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

      const imgbbJson = (await imgbbRes.json()) as {
        success?: boolean;
        data?: {url?: string; display_url?: string; delete_url?: string};
        error?: {message?: string};
      };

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
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
