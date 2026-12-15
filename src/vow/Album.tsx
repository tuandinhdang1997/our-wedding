import { useEffect, useRef, useState } from 'react';
import { photos } from '../lib/photos';
import { Close, Img, Overlay } from './ui';

// Xếp như các trang album: 1 ảnh lớn + 2 ảnh nhỏ, rồi 2 ảnh bằng nhau, rồi đảo bên.
const PATTERN = ['big', '', '', 'half', 'half', 'big r', '', '', 'half', 'half'];

function Lightbox({ i, set, onClose }: { i: number; set: (i: number) => void; onClose: () => void }) {
  const x0 = useRef<number | null>(null);
  const go = (d: number) => set((i + d + photos.length) % photos.length);
  const nav = useRef(go);
  nav.current = go;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nav.current(1);
      if (e.key === 'ArrowLeft') nav.current(-1);
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  return (
    <Overlay label="Xem ảnh" className="lb" onClose={onClose}>
      <div
        className="lb-im"
        onPointerDown={(e) => {
          x0.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const dx = x0.current === null ? 0 : e.clientX - x0.current;
          x0.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        <Img key={i} k={photos[i].original} sizes="100vw" eager />
      </div>
      <button type="button" className="lb-n p" onClick={() => go(-1)} aria-label="Ảnh trước">
        ‹
      </button>
      <button type="button" className="lb-n n" onClick={() => go(1)} aria-label="Ảnh sau">
        ›
      </button>
      <p className="lb-c">
        {i + 1} / {photos.length}
      </p>
      <Close onClick={onClose} />
    </Overlay>
  );
}

export function Album({ onClose }: { onClose: () => void }) {
  const [at, setAt] = useState<number | null>(null);
  return (
    <>
      <Overlay label="Album ảnh cưới" className="al" onClose={onClose}>
        <div className="al-in">
          <h2 className="s1">Our album</h2>
          <div className="al-g">
            {photos.map((p, i) => (
              <button key={p.id} type="button" className={PATTERN[i % PATTERN.length]} onClick={() => setAt(i)} aria-label={`Phóng to: ${p.alt}`}>
                <Img k={p.original} sizes="(min-width: 900px) 34vw, 66vw" position="50% 45%" />
              </button>
            ))}
          </div>
          <button type="button" className="more" onClick={onClose}>
            ← Quay lại thiệp
          </button>
        </div>
        <Close onClick={onClose} />
      </Overlay>
      {at !== null && <Lightbox i={at} set={setAt} onClose={() => setAt(null)} />}
    </>
  );
}
