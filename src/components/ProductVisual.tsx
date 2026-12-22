import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  imageUrl?: string;
  imageAlt?: string;
  objectPosition?: string;
  imageScale?: number;
  eager?: boolean;
  className?: string;
  imgClassName?: string;
}

export function ProductVisual({
  product,
  imageUrl,
  imageAlt,
  objectPosition,
  imageScale,
  eager = false,
  className = '',
  imgClassName = '',
}: ProductVisualProps) {
  const src = imageUrl || product.photoUrl || product.gallery[0]?.url;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  const isZoomed = typeof imageScale === 'number' && imageScale > 1.01;
  const transformStyle = isZoomed
    ? {
        objectPosition: objectPosition || '50% 50%',
        transformOrigin: objectPosition || '50% 50%',
        transform: `scale(${imageScale})`,
      }
    : objectPosition
      ? { objectPosition }
      : undefined;

  if (src && failedSrc !== src) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{ backgroundColor: product.backdropTone || '#F5F2F9' }}
      >
        <img
          src={src}
          alt={imageAlt || product.title}
          loading="eager"
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          onError={() => setFailedSrc(src)}
          style={transformStyle}
          className={`h-full w-full object-cover transition-transform duration-300 ease-out ${
            isZoomed ? '' : 'group-hover:scale-[1.03]'
          } ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#EFEAF6] p-4 text-[#593B8B] ${className}`}
    >
      <Package className="h-8 w-8 opacity-60" />
      <span className="mt-1.5 text-center text-[11px] font-medium opacity-75">
        {product.title}
      </span>
    </div>
  );
}
