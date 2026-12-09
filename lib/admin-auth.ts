import crypto from 'crypto';

// Pre-computed salted scrypt digest used ONLY when process.env.ADMIN_PASSWORD is not configured.
// Plaintext credentials are never stored in frontend or backend source files.
const DEFAULT_SALT = 'dp_mumbai_seo_v1_salt';
const DEFAULT_SCRYPT_HEX =
  '52af1ddd6124fb13bee686ec8089b251f6cf5ef152b743f9b19b7b69be233c5cf7b88e22e9c7583a268a6fb3516c466484cbf4d91fc6e2e2ce93639a7abb2cbb';

// Ephemeral in-memory HMAC signing secret if ADMIN_SESSION_SECRET is not provided in env.
declare global {
  var __definePropertySessionSecret: string | undefined;
  var __definePropertyLoginAttempts: Map<string, { count: number; resetAt: number }> | undefined;
}

function getSigningSecret(): string {
  if (process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  if (!globalThis.__definePropertySessionSecret) {
    globalThis.__definePropertySessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__definePropertySessionSecret;
}

function getRateLimitMap(): Map<string, { count: number; resetAt: number }> {
  if (!globalThis.__definePropertyLoginAttempts) {
    globalThis.__definePropertyLoginAttempts = new Map();
  }
  return globalThis.__definePropertyLoginAttempts;
}

export function checkLoginRateLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
  const map = getRateLimitMap();
  const now = Date.now();
  const entry = map.get(clientKey);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= 8) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

export function recordFailedLogin(clientKey: string): void {
  const map = getRateLimitMap();
  const now = Date.now();
  const entry = map.get(clientKey);
  if (!entry || now > entry.resetAt) {
    map.set(clientKey, { count: 1, resetAt: now + 10 * 60 * 1000 });
  } else {
    entry.count += 1;
    map.set(clientKey, entry);
  }
}

export function clearFailedLogins(clientKey: string): void {
  getRateLimitMap().delete(clientKey);
}

export function verifyAdminPassword(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 128) {
    return false;
  }

  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (configuredPassword && configuredPassword.trim().length > 0) {
    const expectedHash = crypto.scryptSync(configuredPassword.trim(), DEFAULT_SALT, 64);
    const providedHash = crypto.scryptSync(candidate, DEFAULT_SALT, 64);
    return crypto.timingSafeEqual(expectedHash, providedHash);
  }

  const providedHash = crypto.scryptSync(candidate, DEFAULT_SALT, 64);
  const expectedHash = Buffer.from(DEFAULT_SCRYPT_HEX, 'hex');
  if (providedHash.length !== expectedHash.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedHash, expectedHash);
}

interface TokenPayload {
  role: 'admin';
  iat: number;
  exp: number;
  nonce: string;
}

export function issueAdminToken(): { token: string; expiresAt: number } {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 12 * 60 * 60; // 12 hours
  const payload: TokenPayload = {
    role: 'admin',
    iat: now,
    exp,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: exp * 1000,
  };
}

export function verifyAdminToken(token: string | null | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');

  const sigBufA = Buffer.from(providedSig);
  const sigBufB = Buffer.from(expectedSig);
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as TokenPayload;
    const now = Math.floor(Date.now() / 1000);
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > now;
  } catch {
    return false;
  }
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}
