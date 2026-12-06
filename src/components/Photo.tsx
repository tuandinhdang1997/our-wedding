import { useState, type CSSProperties } from 'react';
import { photo as getPhoto, src, srcSet, type Photo as PhotoData } from '../lib/photos';

type PictureProps = {
  p: PhotoData;
  sizes: string;
  className?: string;
  alt?: string;
  priority?: boolean;
  style?: CSSProperties;
  onLoad?: () => void;
};

/** <picture> AVIF + WebP với srcset 480/960/1600. */
export function Picture({ p, sizes, className, alt, priority, style, onLoad }: PictureProps) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(p, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(p, 'webp')} sizes={sizes} />
      <img
        src={src(p, 960, 'webp')}
        width={p.width}
        height={p.height}
        alt={alt ?? p.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        draggable={false}
        className={className}
        style={style}
        onLoad={onLoad}
        ref={(img) => {
          // Ảnh đã có sẵn trong cache có thể tải xong trước khi React gắn onLoad.
          if (img?.complete && img.naturalWidth > 0) onLoad?.();
        }}
      />
    </picture>
  );
}

type PhotoProps = {
  /** Tên file gốc, ví dụ "HAN00791" */
  k?: string;
  p?: PhotoData;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string;
  /** object-position, ví dụ "50% 20%" để giữ khuôn mặt khi cắt khung */
  position?: string;
};

/** Ảnh có nền mờ (LQIP) hiện ngay, ảnh thật hiện dần khi tải xong. */
export function Photo({ k, p, sizes, className = '', imgClassName = '', priority, alt, position }: PhotoProps) {
  const ph = p ?? getPhoto(k!);
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 scale-110 bg-cover bg-center blur-xl"
        style={{ backgroundImage: `url(${ph.lqip})`, backgroundPosition: position }}
      />
      <Picture
        p={ph}
        sizes={sizes}
        alt={alt}
        priority={priority}
        onLoad={() => setLoaded(true)}
        style={position ? { objectPosition: position } : undefined}
        className={`relative h-full w-full object-cover transition-opacity duration-1000 ease-out ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
}
