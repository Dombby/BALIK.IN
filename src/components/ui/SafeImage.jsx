import { useState } from 'react';
import { Package } from 'lucide-react';

export function SafeImage({ src, alt, className = '', fallbackClassName = '', ...props }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className} ${fallbackClassName}`}
      >
        <Package className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
}
