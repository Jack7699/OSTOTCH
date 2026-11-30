import React, { useState } from 'react';
import { Landmark } from 'lucide-react';

interface PortalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const PortalImage: React.FC<PortalImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0D4A2E] via-[#133C29] to-[#0A2217] text-white/90 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="w-10 h-10 text-[#C8A45D] mb-3" strokeWidth={1.5} />
        {fallbackTitle && (
          <p className="font-display text-sm text-center tracking-wide text-white/90 max-w-xs">
            {fallbackTitle}
          </p>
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
    />
  );
};
