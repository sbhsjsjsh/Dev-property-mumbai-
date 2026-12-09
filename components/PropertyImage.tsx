'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Building2 } from 'lucide-react';

interface PropertyImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
  fallbackTitle?: string;
}

export default function PropertyImage({
  src,
  alt,
  fill = false,
  width,
  height,
  priority = false,
  sizes,
  className = '',
  fallbackTitle,
}: PropertyImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 text-slate-600 p-6 text-center ${
          fill ? 'absolute inset-0 w-full h-full' : 'w-full h-full'
        }`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-slate-400 mb-2" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-700">{fallbackTitle || alt}</span>
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes || '(max-width: 768px) 100vw, 50vw'}
        referrerPolicy="no-referrer"
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width || 1200}
      height={height || 900}
      priority={priority}
      sizes={sizes || '(max-width: 768px) 100vw, 50vw'}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
