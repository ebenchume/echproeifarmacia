import { useState } from 'react';
import { Pill } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF2FA] via-[#F7F9FB] to-[#EBF6F1] text-[#0A4D8C] p-6 text-center"
        role="img"
        aria-label={alt}
      >
        <Pill className="w-8 h-8 mb-2 opacity-75" strokeWidth={1.6} />
        {fallbackTitle && (
          <span className="text-xs font-medium text-[#516274] max-w-[180px] line-clamp-2">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
