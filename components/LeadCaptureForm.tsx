'use client';

import { useState } from 'react';
import { CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';

interface LeadCaptureFormProps {
  defaultLocation?: string;
  defaultMessage?: string;
  sourcePage: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
}

const MUMBAI_LOCATIONS = [
  'Dadar West & East',
  'Worli Sea Face',
  'Bandra West & Pali Hill',
  'Powai Lakefront',
  'South Mumbai (Prabhadevi / Malabar Hill)',
  'Thane West (Pokhran Rd / Ghodbunder)',
  'BKC & Santacruz East',
  'Open to Advisor Recommendation',
];

const CONFIGURATIONS = ['2 BHK', '3 BHK', '4 BHK', '5 BHK / Duplex', 'Penthouse'];

const BUDGETS = [
  '₹1.2 Cr – ₹2.5 Cr',
  '₹2.5 Cr – ₹5.0 Cr',
  '₹5.0 Cr – ₹10.0 Cr',
  '₹10.0 Cr – ₹20.0 Cr',
  '₹20.0 Cr+',
];

export default function LeadCaptureForm({
  defaultLocation = 'Dadar West & East',
  defaultMessage = '',
  sourcePage,
  heading = 'Request Floor Plans & Direct Cost Sheet',
  subheading = 'Speak directly with a MahaRERA-registered Mumbai advisor. Zero brokerage on primary developer inventory.',
  compact = false,
}: LeadCaptureFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLocation, setPreferredLocation] = useState(defaultLocation);
  const [configuration, setConfiguration] = useState('3 BHK');
  const [budget, setBudget] = useState('₹2.5 Cr – ₹5.0 Cr');
  const [message, setMessage] = useState(defaultMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[+\d][\d\s\-()]{7,18}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit Indian or international mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          preferredLocation,
          configuration,
          budget,
          message: message.trim(),
          sourcePage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not submit your enquiry. Please try again.');
        return;
      }
      setSubmittedRef(data.leadId || 'CONFIRMED');
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error while sending your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div
        id="enquiry-form"
        className="bg-slate-50 border border-slate-200 rounded-lg p-6 sm:p-8 space-y-4"
        role="status"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl font-semibold text-slate-950">
              Enquiry Received
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thank you. Your Mumbai property brief has been assigned to a senior advisor for{' '}
              <span className="font-medium text-slate-900">{preferredLocation}</span>. Expect verified
              floor plans and direct developer pricing within 2 business hours.
            </p>
            <p className="font-mono text-xs text-slate-500 pt-1">Reference ID: {submittedRef}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSubmittedRef(null)}
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-md hover:bg-slate-100 transition-colors"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <div
      id="enquiry-form"
      className={`bg-white border border-slate-200 rounded-lg ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}
    >
      <div className="mb-6">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-slate-950">
          {heading}
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{subheading}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`name-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
              Full Name *
            </label>
            <input
              id={`name-${sourcePage}`}
              type="text"
              required
              autoComplete="name"
              placeholder="e.g. Ananya Kulkarni"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
            />
          </div>

          <div>
            <label htmlFor={`phone-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
              Mobile Number *
            </label>
            <input
              id={`phone-${sourcePage}`}
              type="tel"
              required
              autoComplete="tel"
              placeholder="+91 98200 00000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`email-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
              Email Address *
            </label>
            <input
              id={`email-${sourcePage}`}
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
            />
          </div>

          <div>
            <label htmlFor={`location-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
              Preferred Mumbai Location
            </label>
            <select
              id={`location-${sourcePage}`}
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
            >
              {MUMBAI_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`config-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
              Configuration
            </label>
            <select
              id={`config-${sourcePage}`}
              value={configuration}
              onChange={(e) => setConfiguration(e.target.value)}
              className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
            >
              {CONFIGURATIONS.map((cfg) => (
                <option key={cfg} value={cfg}>
                  {cfg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`budget-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
              Budget Allocation
            </label>
            <select
              id={`budget-${sourcePage}`}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full h-11 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
            >
              {BUDGETS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor={`notes-${sourcePage}`} className="block text-xs font-medium text-slate-700 mb-1.5">
            Specific Requirement (Optional)
          </label>
          <textarea
            id={`notes-${sourcePage}`}
            rows={compact ? 2 : 3}
            placeholder="e.g. Ready-to-move preferred, sea-facing high floor, or weekend site visit..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0F2942] focus:ring-1 focus:ring-[#0F2942]"
          />
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 inline-flex items-center justify-center gap-2 px-6 text-sm font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Sending Enquiry...</span>
            </>
          ) : (
            <>
              <span>Request Cost Sheet & Site Visit</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>

        <p className="text-xs text-slate-500">
          Confidential advisory. Your details are never shared with third-party telemarketers.
        </p>
      </form>
    </div>
  );
}
