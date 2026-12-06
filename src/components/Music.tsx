import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { wedding } from '../config/wedding';
import { storage } from '../lib/hooks';
import { ease } from './ui';

const PREF = 'tuan-linh-music';
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

type MusicApi = {
  index: number;
  playing: boolean;
  /** Gọi trong sự kiện bấm "Mở thiệp" — trình duyệt chỉ cho phát nhạc sau một cú chạm. */
  begin: () => void;
  toggle: () => void;
  next: () => void;
};

const Ctx = createContext<MusicApi | null>(null);

export function useMusic() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useMusic phải nằm trong <MusicProvider>');
  return api;
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const tracks = wedding.music;
  const [audio] = useState(() => {
    const a = new Audio();
    a.preload = 'none';
    return a;
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const indexRef = useRef(0);
  const loadedRef = useRef(-1);
  const resumeRef = useRef(false);

  const start = useCallback(
    (i: number) => {
      if (loadedRef.current !== i) {
        audio.src = BASE + tracks[i].src;
        loadedRef.current = i;
      }
      indexRef.current = i;
      setIndex(i);
      // Âm lượng tăng dần trong 2,5 giây (iOS bỏ qua audio.volume nên ở iOS phát ngay mức đầy).
      audio.volume = 0;
      audio.play().catch(() => setPlaying(false));
      const t0 = performance.now();
      const step = (t: number) => {
        // t (mốc khung hình) có thể sớm hơn t0 một chút — kẹp về [0, 1] để không đặt âm lượng âm.
        const k = Math.max(0, Math.min(1, (t - t0) / 2500));
        audio.volume = 0.8 * k;
        if (k < 1 && !audio.paused) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    [audio, tracks],
  );

  useEffect(() => {
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => start((indexRef.current + 1) % tracks.length);
    // Tạm dừng khi khách chuyển sang ứng dụng khác, phát tiếp khi quay lại.
    const onVisibility = () => {
      if (document.hidden) {
        if (!audio.paused) {
          resumeRef.current = true;
          audio.pause();
        }
      } else if (resumeRef.current) {
        resumeRef.current = false;
        audio.play().catch(() => {});
      }
    };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [audio, start, tracks.length]);

  const api = useMemo<MusicApi>(
    () => ({
      index,
      playing,
      begin: () => {
        if (storage.get(PREF) !== 'off') start(indexRef.current);
      },
      toggle: () => {
        if (audio.paused) {
          storage.set(PREF, 'on');
          start(indexRef.current);
        } else {
          storage.set(PREF, 'off');
          audio.pause();
        }
      },
      next: () => {
        storage.set(PREF, 'on');
        start((indexRef.current + 1) % tracks.length);
      },
    }),
    [audio, index, playing, start, tracks.length],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

function Disc({ spinning }: { spinning: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className={`size-full motion-safe:animate-spin-slow ${spinning ? '' : '[animation-play-state:paused]'}`} aria-hidden>
      <circle cx="24" cy="24" r="23" fill="#15100c" />
      {[19, 16, 13].map((r) => (
        <circle key={r} cx="24" cy="24" r={r} fill="none" stroke="#3a2e25" strokeWidth="0.6" />
      ))}
      <circle cx="24" cy="24" r="8" fill="#b08d57" />
      <circle cx="24" cy="24" r="1.6" fill="#15100c" />
      <path d="M9 17a17 17 0 0 1 9-8" stroke="#f3ebdd" strokeOpacity=".25" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function MusicPlayer() {
  const { index, playing, toggle, next } = useMusic();
  const [open, setOpen] = useState(false);
  const track = wedding.music[index];

  return (
    <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2 md:right-6 md:bottom-6" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.4, ease }}
            className="flex items-center gap-1 rounded-full border border-gold/30 bg-espresso/90 py-1.5 pr-2 pl-5 text-ivory-dark shadow-xl backdrop-blur-md"
          >
            <div className="mr-2 max-w-[44vw] min-w-0 leading-tight sm:max-w-56">
              <p className="truncate font-serif text-[15px] font-medium">{track.title}</p>
              <p className="truncate text-[11px] text-ivory-dark/60">{track.artist}</p>
            </div>
            <button onClick={toggle} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label={playing ? 'Tạm dừng nhạc' : 'Phát nhạc'}>
              {playing ? (
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                  <path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.5-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8Z" />
                </svg>
              )}
            </button>
            <button onClick={next} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label="Bài tiếp theo">
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                <path d="M5 5.6v12.8a1 1 0 0 0 1.55.83L15 13.6V18a1 1 0 0 0 2 0V6a1 1 0 0 0-2 0v4.4L6.55 4.77A1 1 0 0 0 5 5.6Z" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Thu gọn trình phát nhạc' : `Nhạc nền: ${track.title}`}
        className="relative size-13 rounded-full p-1 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.6)] ring-1 ring-gold/40 transition-transform hover:scale-105"
        style={{ background: 'radial-gradient(circle at 30% 30%, #3a2e25, #15100c)' }}
      >
        <Disc spinning={playing} />
        {!playing && (
          <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-gold text-[9px] text-espresso" aria-hidden>
            ♪
          </span>
        )}
      </button>
    </div>
  );
}
