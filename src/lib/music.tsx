import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { wedding } from '../config/wedding';
import { storage } from './hooks';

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
