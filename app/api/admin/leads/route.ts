import { NextRequest, NextResponse } from 'next/server';
import { extractBearerToken, verifyAdminToken } from '@/lib/admin-auth';
import { getAllLeads, updateLeadStatus } from '@/lib/seo-store';
import type { LeadStatus } from '@/lib/types';

const ALLOWED_STATUSES: LeadStatus[] = ['new', 'contacted', 'site_visit', 'closed'];

function requireAdmin(req: NextRequest): NextResponse | null {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
  }
  return null;
}

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  return NextResponse.json({ leads: getAllLeads() });
}

export async function PATCH(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const status = body?.status as LeadStatus;

    if (!id || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Valid lead ID and status are required.' }, { status: 400 });
    }

    const updated = updateLeadStatus(id, status);
    return NextResponse.json({ lead: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to update lead.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
