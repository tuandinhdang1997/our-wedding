import { useEffect, useState, type MouseEvent } from 'react';

const LINKS = [
  ['thiep-moi', 'Thiệp mời'],
  ['cac-le', 'Các lễ'],
  ['chuyen-tinh', 'Chuyện tình'],
  ['album', 'Album'],
  ['xac-nhan', 'Xác nhận'],
] as const;

/** Thanh menu trên cùng, chỉ hiện trên máy tính. */
export function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(scrollY > innerHeight * 0.75);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  // Tự cuộn thay vì đổi #hash, để mã tên khách trên link (#k-…) không bị mất.
  const go = (id?: string) => (e: MouseEvent) => {
    e.preventDefault();
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = id ? (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + scrollY : 0;
    scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  };
  return (
    <nav className={`nav dk ${solid ? 'solid' : ''}`} aria-label="Menu">
      <a href="#top" className="s2" onClick={go()} aria-label="Về đầu trang">
        T &amp; L
      </a>
      <div>
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={go(id)}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
