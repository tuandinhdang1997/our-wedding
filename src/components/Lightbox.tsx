import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLockScroll } from '../lib/hooks';
import type { Photo as PhotoData } from '../lib/photos';
import { Picture, Photo } from './Photo';
import { ease } from './ui';

type Props = {
  list: PhotoData[];
  index: number;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
};

const SIZES = '(min-aspect-ratio: 2/3) 58vh, 94vw';

export function Lightbox({ list, index, title, onIndex, onClose }: Props) {
  const [dir, setDir] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const p = list[index];
  const at = (d: number) => (index + d + list.length) % list.length;
  const go = (d: number) => {
    setDir(d);
    onIndex(at(d));
  };
  useLockScroll(true);

  // Bàn phím: ← → chuyển ảnh, Esc đóng, Tab chỉ đi vòng trong hộp thoại.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') onClose();
      else if (e.key === 'Tab' && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll<HTMLElement>('button')];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => prev?.focus?.();
  }, []);

  return createPortal(
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — ảnh ${index + 1} trên ${list.length}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease }}
      className="fixed inset-0 z-[90] bg-[#0e0a08] text-ivory-dark"
    >
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={p.id}
          custom={dir}
          variants={{
            enter: (d: number) => ({ x: d * 80, opacity: 0 }),
            center: { x: 0, opacity: 1 },
            exit: (d: number) => ({ x: d * -80, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.5, ease }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.6}
          onDragEnd={(_, info) => {
            if (info.offset.x < -60 || info.velocity.x < -500) go(1);
            else if (info.offset.x > 60 || info.velocity.x > 500) go(-1);
          }}
          className="absolute inset-0 flex touch-pan-y items-center justify-center"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <Photo p={p} sizes={SIZES} priority className="aspect-[2/3] h-[min(84svh,141vw)] select-none" imgClassName="object-contain" />
        </motion.div>
      </AnimatePresence>

      {/* Tải trước ảnh kề bên để vuốt không phải chờ */}
      <div aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0">
        {[at(1), at(-1)].map((i) => (
          <Picture key={list[i].id} p={list[i]} sizes={SIZES} priority alt="" />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3 md:p-5">
        <p className="eyebrow pl-2 text-[10px] text-ivory-dark/70">{title}</p>
        <button ref={closeRef} onClick={onClose} className="pointer-events-auto grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label="Đóng">
          <svg viewBox="0 0 24 24" className="size-5 stroke-current" fill="none" strokeWidth="1.5" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <button onClick={() => go(-1)} className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/20 hover:bg-white/10 md:left-6" aria-label="Ảnh trước">
        <svg viewBox="0 0 24 24" className="size-5 stroke-current" fill="none" strokeWidth="1.5" aria-hidden>
          <path d="m15 5-7 7 7 7" />
        </svg>
      </button>
      <button onClick={() => go(1)} className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/20 hover:bg-white/10 md:right-6" aria-label="Ảnh sau">
        <svg viewBox="0 0 24 24" className="size-5 stroke-current" fill="none" strokeWidth="1.5" aria-hidden>
          <path d="m9 5 7 7-7 7" />
        </svg>
      </button>

      <p className="absolute inset-x-0 bottom-4 text-center font-serif text-lg tracking-[0.2em] text-ivory-dark/80 lining-nums tabular-nums" aria-live="polite">
        {index + 1} / {list.length}
      </p>
    </motion.div>,
    document.body,
  );
}
