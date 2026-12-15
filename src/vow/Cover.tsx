import { useRef, useState, type PointerEvent } from 'react';
import { vow } from '../config/vow';
import { mainEvent } from '../config/wedding';
import { vnDate } from '../lib/dates';
import { useLockScroll } from '../lib/hooks';
import { useMusic } from '../lib/music';
import { DEFAULT_GUEST } from './guest';
import { Art, Img } from './ui';

/** Bìa thiệp: ảnh trong khung rõ dần theo ngón tay kéo; kéo rồi thả tay, hoặc chạm một cái, là mở. */
export function Cover({ guest, onOpen, onGone }: { guest: string | null; onOpen: () => void; onGone: () => void }) {
  const music = useMusic();
  const [clear, setClear] = useState(0);
  const [state, setState] = useState<'idle' | 'drag' | 'open' | 'out'>('idle');
  const last = useRef<[number, number] | null>(null);
  const dist = useRef(0);
  useLockScroll(true);
  const d = vnDate(mainEvent().start);

  const open = () => {
    if (state === 'open' || state === 'out') return;
    music.begin(); // phải gọi ngay trong thao tác chạm thì iOS/Android mới cho phát nhạc
    setClear(1);
    setState('open');
    setTimeout(() => {
      setState('out');
      onOpen();
    }, 750);
    setTimeout(onGone, 1900);
  };
  const down = (e: PointerEvent) => {
    last.current = [e.clientX, e.clientY];
    if (state === 'idle') setState('drag');
  };
  const move = (e: PointerEvent) => {
    if (!last.current || state !== 'drag') return;
    dist.current += Math.hypot(e.clientX - last.current[0], e.clientY - last.current[1]);
    last.current = [e.clientX, e.clientY];
    setClear(Math.min(1, dist.current / 260));
  };
  const up = () => {
    if (last.current) open();
    last.current = null;
  };

  return (
    <div
      className={`cv ${state}`}
      role="button"
      tabIndex={0}
      aria-label={`Thiệp mời gửi ${guest ?? DEFAULT_GUEST}. Chạm để mở thiệp.`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        last.current = null;
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        open();
      }}
    >
      <div className="cv-in">
        <p className="s1 cv-t">Celebrate Love</p>
        <p className="cg cv-s">With us</p>
        <div className="cv-f">
          <div className="oval-hole">
            <Img
              k={vow.cover.photo}
              position={vow.cover.position}
              sizes="(min-width: 900px) 420px, 240px"
              eager
              style={{ filter: `blur(calc(var(--u) * ${(1 - clear) * 0.9}))`, transform: `scale(${1.18 - clear * 0.12})` }}
            />
          </div>
          <Art n="oval" />
          <p className="cv-hint" style={{ opacity: 1 - clear * 1.6 }}>
            Chạm &amp; kéo
          </p>
        </div>
        {d && (
          <p className="or cv-d">
            {d.dd}.{d.mm}.{d.yyyy}
          </p>
        )}
        <p className="cg cv-k">Trân trọng kính mời</p>
        <p className="s2 cv-g">{guest ?? DEFAULT_GUEST}</p>
      </div>
    </div>
  );
}
