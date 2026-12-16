import { useEffect, useRef, useState } from 'react';
import { photosOf, type Photo } from '../lib/photos';
import { Close, Img, Overlay } from './ui';

/** Hai chương: các trang album in (giữ nguyên thiết kế), ảnh phóng, rồi tới ảnh lẻ của bộ đó. */
const CHAPTERS = [
  { no: 'Chương I', title: 'Trong cung điện', pages: photosOf('trang-1'), prints: [], photos: photosOf('cung-dien') },
  { no: 'Chương II', title: 'Giữa vườn hoa', pages: photosOf('trang-2'), prints: photosOf('anh-phong'), photos: photosOf('rose') },
];
const photos: Photo[] = CHAPTERS.flatMap((c) => [...c.pages, ...c.prints, ...c.photos]);

// Điện thoại: 1 ảnh lớn + 2 ảnh nhỏ, rồi 2 ảnh bằng nhau, rồi đảo bên; hết vòng thì lặp lại.
const PATTERN = ['big', '', '', 'half', 'half', 'big r', '', '', 'half', 'half'];
/** Cách xếp đoạn cuối để luôn kín hàng, theo số dư khi chia 10. Số dư 0, 3, 5, 8 thì PATTERN tự kín. */
const TAIL: Record<number, string[]> = {
  1: ['big', '', '', 'half', 'half', 'big r', '', '', '', '', ''],
  2: ['half', 'half'],
  4: Array(4).fill('half'),
  6: Array(6).fill(''),
  7: ['big', '', '', ...Array(4).fill('half')],
  9: Array(9).fill(''),
};
const cell = (i: number, n: number) => {
  const tail = TAIL[n % 10] ?? [];
  const start = n - tail.length;
  return i >= start ? tail[i - start] : PATTERN[i % 10];
};

// Máy tính: lưới 6 cột, BIG to gấp đôi (4 ô), WIDE nằm ngang (2 ô; số % là vị trí cắt theo chiều dọc).
// Mỗi chương phải có tổng số ô chia hết cho 6 thì hàng cuối mới kín: cung điện 48 ô, vườn hoa 54 ô.
const BIG = new Set(['HIE02342', 'HIE02546', 'HIE02686', 'HIE03025', 'HIE03355', 'HIE03751', 'HAN00046', 'HAN00205', 'HAN00422', 'HAN00707', 'HAN00871', 'HAN09538', 'HAN09441']);
const WIDE: Record<string, number> = { HIE02874: 88, HIE02963: 94, HAN00568: 74, HAN00746: 62 };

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
  const open = (p: Photo) => setAt(photos.indexOf(p));
  return (
    <>
      <Overlay label="Album ảnh cưới" className="al" onClose={onClose}>
        <div className="al-in">
          <h2 className="s1">Our album</h2>
          {CHAPTERS.map((c) => (
            <section key={c.no}>
              <h3>
                <small>{c.no}</small>
                {c.title}
              </h3>
              <div className="al-p">
                {c.pages.map((p) => (
                  <button key={p.id} type="button" style={{ aspectRatio: `${p.width} / ${p.height}` }} onClick={() => open(p)} aria-label={`Phóng to: ${p.alt}`}>
                    <Img k={p.original} sizes="(min-width: 900px) 46vw, 94vw" />
                  </button>
                ))}
              </div>
              {c.prints.length > 0 && (
                <div className="al-f">
                  {c.prints.map((p) => (
                    <button key={p.id} type="button" onClick={() => open(p)} aria-label={`Phóng to: ${p.alt}`}>
                      <Img k={p.original} sizes="(min-width: 900px) 23vw, 47vw" position="50% 60%" />
                    </button>
                  ))}
                </div>
              )}
              <div className="al-g">
                {c.photos.map((p, i) => (
                  <button key={p.id} type="button" className={`${cell(i, c.photos.length)}${BIG.has(p.original) ? ' xl' : ''}${WIDE[p.original] ? ' ls' : ''}`} onClick={() => open(p)} aria-label={`Phóng to: ${p.alt}`}>
                    <Img k={p.original} sizes="(min-width: 900px) 34vw, 66vw" position={`50% ${WIDE[p.original] ?? 45}%`} />
                  </button>
                ))}
              </div>
            </section>
          ))}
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
