import { NextRequest, NextResponse } from 'next/server';
import { createBuyerLead } from '@/lib/seo-store';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s\-()]{7,18}$/;

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const fullName = cleanText(body?.fullName, 100);
    const phone = cleanText(body?.phone, 24);
    const email = cleanText(body?.email, 120).toLowerCase();
    const preferredLocation = cleanText(body?.preferredLocation, 80) || 'Mumbai (General)';
    const configuration = cleanText(body?.configuration, 50) || '2 / 3 BHK';
    const budget = cleanText(body?.budget, 60) || '₹3 Cr – ₹6 Cr';
    const message = cleanText(body?.message, 600);
    const sourcePage = cleanText(body?.sourcePage, 160) || '/';

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: 'Please enter your full name (at least 2 characters).' },
        { status: 400 }
      );
    }

    if (!PHONE_RE.test(phone)) {
      return NextResponse.json(
        { error: 'Please enter a valid mobile or phone number.' },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const saved = createBuyerLead({
      fullName,
      phone,
      email,
      preferredLocation,
      configuration,
      budget,
      message,
      sourcePage,
    });

    return NextResponse.json(
      {
        success: true,
        leadId: saved.id,
        message: 'Thank you. A senior Mumbai property advisor will contact you within 2 business hours.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to submit enquiry right now. Please check your details and try again.' },
      { status: 400 }
    );
  }
}
