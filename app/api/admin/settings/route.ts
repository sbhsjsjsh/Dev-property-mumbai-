import { NextRequest, NextResponse } from 'next/server';
import { extractBearerToken, verifyAdminToken } from '@/lib/admin-auth';
import { getResolvedSiteUrl, getSiteSettings, updateSiteSettings } from '@/lib/seo-store';

function requireAdmin(req: NextRequest): NextResponse | null {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
  }
  return null;
}

function validateDomain(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Domain must be a full URL starting with https:// or http://');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http:// and https:// URLs are allowed.');
  }
  return `${parsed.protocol}//${parsed.host}`;
}

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  return NextResponse.json({
    settings: getSiteSettings(),
    resolvedSiteUrl: getResolvedSiteUrl(),
  });
}

export async function PATCH(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const patch: Record<string, string> = {};

    if (typeof body?.domain === 'string') {
      patch.domain = validateDomain(body.domain);
    }
    if (typeof body?.businessName === 'string' && body.businessName.trim().length > 1) {
      patch.businessName = body.businessName.trim().slice(0, 80);
    }
    if (typeof body?.contactPhone === 'string') {
      patch.contactPhone = body.contactPhone.trim().slice(0, 32);
    }
    if (typeof body?.contactEmail === 'string') {
      patch.contactEmail = body.contactEmail.trim().slice(0, 120);
    }
    if (typeof body?.officeAddress === 'string') {
      patch.officeAddress = body.officeAddress.trim().slice(0, 220);
    }

    const updated = updateSiteSettings(patch);
    return NextResponse.json({
      settings: updated,
      resolvedSiteUrl: getResolvedSiteUrl(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to update site settings.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
