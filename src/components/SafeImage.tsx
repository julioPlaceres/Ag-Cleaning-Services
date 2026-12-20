import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#38B6FF]/15 via-slate-100 to-[#FF49B8]/10 p-6 text-center text-[#4B5563] ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white ring-2 ring-[#FF49B8] text-[#38B6FF]">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="max-w-[22ch] text-xs font-medium text-[#111827]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
