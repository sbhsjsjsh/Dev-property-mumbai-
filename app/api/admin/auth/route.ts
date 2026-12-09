import { NextRequest, NextResponse } from 'next/server';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  extractBearerToken,
  issueAdminToken,
  recordFailedLogin,
  verifyAdminPassword,
  verifyAdminToken,
} from '@/lib/admin-auth';

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'local';
}

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req);
  const authenticated = verifyAdminToken(token);
  if (!authenticated) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true });
}

export async function POST(req: NextRequest) {
  const clientKey = getClientKey(req);
  const rate = checkLoginRateLimit(clientKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many sign-in attempts. Please retry in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!verifyAdminPassword(password)) {
      recordFailedLogin(clientKey);
      return NextResponse.json({ error: 'Invalid admin password.' }, { status: 401 });
    }

    clearFailedLogins(clientKey);
    const { token, expiresAt } = issueAdminToken();
    return NextResponse.json({
      authenticated: true,
      token,
      expiresAt,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid authentication request.' }, { status: 400 });
  }
}
