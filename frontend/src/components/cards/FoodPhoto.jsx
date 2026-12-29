import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function FoodPhoto({ product, className = '' }) {
  const [failed, setFailed] = useState(false);
  const needsReview = !product?.image || product.imageNeedsReview || failed;

  if (needsReview) {
    return (
      <div
        className={`flex items-center justify-center bg-[#292522] text-[#D6D3D1] ${className}`}
        role="img"
        aria-label={`Photo for ${product?.name || 'this dish'} needs review`}
      >
        <span className="flex flex-col items-center gap-2 px-4 text-center text-xs font-medium">
          <ImageOff className="h-6 w-6 text-[#F97316]" aria-hidden="true" />
          Photo needs review
        </span>
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
