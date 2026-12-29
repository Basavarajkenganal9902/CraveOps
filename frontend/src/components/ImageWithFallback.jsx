import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { resolveImageUrl } from '../services/api';

export default function ImageWithFallback({ src, alt, className = '', fallbackLabel = '' }) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);

  if (!resolved || failed) {
    return (
      <div className={`image-fallback ${className}`} role="img" aria-label={alt || fallbackLabel || 'Culinary preview'}>
        <UtensilsCrossed size={24} aria-hidden="true" />
        {fallbackLabel && <span>{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
