import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';

export const ADMIN_EMAIL = 'admin@gmail.com';
export const ADMIN_PASSWORD = 'admin@987';
export const SESSION_COOKIE = 'snippet_session';

function getSecret(): string {
  return env.AUTH_SECRET || 'snippet-studio-dev-secret-change-me';
}

export function verifyCredentials(email: string, password: string): boolean {
  const emailOk = email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const passOk = password === ADMIN_PASSWORD;
  return emailOk && passOk;
}

export function createSessionToken(email: string): string {
  const payload = JSON.stringify({ email: email.trim().toLowerCase(), exp: Date.now() + 1000 * 60 * 60 * 24 * 30 });
  const b64 = Buffer.from(payload).toString('base64url');
  const sig = createHmac('sha256', getSecret()).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): { email: string } | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [b64, sig] = parts;
  const expected = createHmac('sha256', getSecret()).update(b64).digest('base64url');
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.email !== 'string') return null;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    if (payload.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}
