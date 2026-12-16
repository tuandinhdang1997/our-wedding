import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { photo, src, srcSet } from '../lib/photos';

const ART = `${import.meta.env.BASE_URL}vow-art/`;

/** Hoa văn trang trí (do scripts/ornaments tạo ra). */
export const Art = ({ n, className = '', style }: { n: string; className?: string; style?: CSSProperties }) => (
  <img src={`${ART}${n}.webp`} alt="" aria-hidden="true" draggable={false} loading="lazy" decoding="async" className={`e ${className}`} style={style} />
);
export const artUrl = (n: string) => `url(${ART}${n}.webp)`;

/** r(39) = 39 đơn vị trên khung thiết kế rộng 390 (xem biến --u trong vow.css). */
export const r = (n: number) => `calc(var(--u) * ${n / 10})`;
export const box = (x: number, y: number, w: number, h?: number): CSSProperties => ({ left: r(x), top: r(y), width: r(w), ...(h ? { height: r(h) } : {}) });

type ImgProps = { k: string; /** Bản cắt ngang cho máy tính, phải có trong src/data/wide.json. */ wide?: string; /** Dùng bản ngang ở cả điện thoại (khung ảnh nằm ngang). */ always?: boolean; sizes: string; className?: string; style?: CSSProperties; position?: string; eager?: boolean; alt?: string; onClick?: () => void };

const WIDE = `${import.meta.env.BASE_URL}images/ngang/`;
const wideSet = (k: string, f: string) => [1440, 2400].map((w) => `${WIDE}${k}-${w}.${f} ${w}w`).join(', ');

export function Img({ k, wide, always, sizes, className = '', style, position, eager, alt, onClick }: ImgProps) {
  const p = photo(k);
  return (
    <picture className={`im ${className}`} style={{ ...style, backgroundImage: `url(${p.lqip})`, backgroundPosition: position }} onClick={onClick}>
      {wide && <source media={always ? undefined : '(min-width: 900px)'} type="image/avif" srcSet={wideSet(wide, 'avif')} sizes={sizes} />}
      {wide && <source media={always ? undefined : '(min-width: 900px)'} type="image/webp" srcSet={wideSet(wide, 'webp')} sizes={sizes} />}
      <source type="image/avif" srcSet={srcSet(p, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(p, 'webp')} sizes={sizes} />
      <img src={src(p, 960, 'webp')} alt={alt ?? p.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" draggable={false} style={position ? { objectPosition: position } : undefined} />
    </picture>
  );
}

/** Thêm class "in" cho mọi phần tử .a khi chúng cuộn vào màn hình. */
export function useReveal(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active || !ref.current) return;
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    ref.current.querySelectorAll('.a').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active]);
  return ref;
}

/** Lớp phủ toàn màn hình: khoá cuộn, đóng bằng phím Esc hoặc nút Back của điện thoại. */
export function Overlay({ label, className = '', onClose, children }: { label: string; className?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const el = ref.current;
    const last = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    el?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const all = document.querySelectorAll('[data-overlay]');
      if (all[all.length - 1] === el) close.current();
    };
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('keydown', key);
      root.style.overflow = prev;
      last?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div ref={ref} data-overlay role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`ov ${className}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>
  );
}

export const Close = ({ onClick, label = 'Đóng' }: { onClick: () => void; label?: string }) => (
  <button type="button" className="x" onClick={onClick} aria-label={label}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
  </button>
);

/** Ô chưa có thông tin: tô vàng khi chạy trên máy, không hiện trên trang thật. */
export const Missing = ({ v, label }: { v: string; label: string }) => (v ? <>{v}</> : import.meta.env.DEV ? <mark>[CẦN ĐIỀN: {label}]</mark> : null);
