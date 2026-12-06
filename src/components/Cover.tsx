import { motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { wedding } from '../config/wedding';
import { guestName, useLockScroll } from '../lib/hooks';
import { useMusic } from './Music';
import { Photo } from './Photo';
import { ArchFrame, Divider, ease } from './ui';

/** Hai cánh cửa ngà, mỗi cánh mang một nửa đường vòm vàng — khi mở, vòm tách đôi. */
function Door({ side, opening, onDone, reduce }: { side: 'left' | 'right'; opening: boolean; onDone?: () => void; reduce: boolean }) {
  const left = side === 'left';
  return (
    <motion.div
      aria-hidden
      className={`absolute inset-y-0 w-1/2 overflow-hidden bg-ivory ${left ? 'left-0' : 'right-0'}`}
      initial={false}
      animate={{ x: opening ? (left ? '-100%' : '100%') : 0 }}
      transition={{ duration: reduce ? 0.3 : 1.5, ease: [0.65, 0, 0.35, 1], delay: reduce ? 0 : 0.5 }}
      onAnimationComplete={() => opening && onDone?.()}
      style={{ boxShadow: opening ? (left ? '20px 0 40px -20px rgb(0 0 0 / .35)' : '-20px 0 40px -20px rgb(0 0 0 / .35)') : 'none' }}
    >
      <div
        className="arch absolute top-1/2 border border-gold/45"
        style={{
          width: 'min(88vw, 520px)',
          height: 'min(90svh, 860px)',
          transform: 'translateY(-50%)',
          [left ? 'right' : 'left']: 'calc(min(88vw, 520px) / -2)',
        }}
      />
      <div
        className="arch absolute top-1/2 border border-gold/25"
        style={{
          width: 'calc(min(88vw, 520px) - 20px)',
          height: 'calc(min(90svh, 860px) - 20px)',
          transform: 'translateY(-50%)',
          [left ? 'right' : 'left']: 'calc((min(88vw, 520px) - 20px) / -2)',
        }}
      />
    </motion.div>
  );
}

export function Cover({ onDone }: { onDone: () => void }) {
  const music = useMusic();
  const reduce = useReducedMotion() ?? false;
  const guest = useMemo(guestName, []);
  const [opening, setOpening] = useState(false);
  useLockScroll(true);

  const open = () => {
    if (opening) return;
    music.begin(); // phải gọi ngay trong sự kiện bấm để iOS/Android cho phép phát nhạc
    setOpening(true);
  };

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Thiệp mời cưới">
      <Door side="left" opening={opening} reduce={reduce} onDone={onDone} />
      <Door side="right" opening={opening} reduce={reduce} />

      <motion.div
        className="relative z-10 flex h-full flex-col items-center justify-center overflow-y-auto px-6 py-8 text-center"
        initial={{ opacity: 0 }}
        animate={opening ? { opacity: 0, scale: 0.97 } : { opacity: 1, scale: 1 }}
        transition={{ duration: opening ? 0.5 : 1.2, ease }}
      >
        <p className="eyebrow text-gold-deep">Thiệp mời cưới</p>

        <ArchFrame className="mt-6 aspect-[3/4] h-[min(33svh,290px)] shrink-0">
          <Photo k="HAN00422" priority sizes="240px" className="h-full w-full" position="50% 22%" />
        </ArchFrame>

        <h1 className="mt-8 font-script text-[clamp(2.9rem,12vw,4.2rem)] leading-none text-ink">
          {wedding.couple.short.split('&')[0].trim()} <span className="text-gold">&</span> {wedding.couple.short.split('&')[1].trim()}
        </h1>

        <Divider className="mt-6" />

        <p className="eyebrow mt-5 text-ink-soft">Trân trọng kính mời</p>
        <p className="mt-1 max-w-xs font-serif text-[1.8rem] leading-snug text-ink italic">{guest}</p>

        <button type="button" onClick={open} className="seal mt-8 shrink-0" aria-label="Mở thiệp">
          T&amp;L
        </button>
        <p className="mt-4 text-[12px] tracking-[0.18em] text-ink-soft">Chạm vào con dấu để mở thiệp</p>
      </motion.div>
    </div>
  );
}
