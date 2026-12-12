import { Flame } from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { sanitizeImageUrl } from '../utils/sanitize';

interface CandleArtworkProps {
  image?: string;
  alt: string;
  title: string;
  subtitle?: string;
  className?: string;
  enableHoverZoom?: boolean;
  priority?: boolean;
}

export const CandleArtwork = memo(function CandleArtwork({
  image,
  alt,
  title,
  subtitle,
  className = '',
  enableHoverZoom = false,
  priority = false,
}: CandleArtworkProps) {
  const safeImage = sanitizeImageUrl(image);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [safeImage]);

  if (safeImage && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EDF1E3] ${className}`}>
        <img
          src={safeImage}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            enableHoverZoom ? 'group-hover:scale-[1.03]' : ''
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`persian-boteh-bg relative flex flex-col items-center justify-center overflow-hidden p-6 text-center ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C4A259]/30 bg-white/90 text-[#4A582C] shadow-xs">
        <Flame className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-3 font-editorial text-lg font-bold text-[#242D14]">
        {title}
      </p>
      <p className="mt-1 text-xs text-[#55613E]">
        {subtitle || 'بهار کندل'}
      </p>
    </div>
  );
});
