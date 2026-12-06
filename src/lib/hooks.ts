import { useEffect, useState } from 'react';

/** Khoá cuộn trang khi một lớp phủ (bìa thiệp, lightbox, menu) đang mở. */
export function useLockScroll(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, [active]);
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

export function useNow(intervalMs: number, enabled = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
  return now;
}

/** Tên khách lấy từ link mời: ?to=Anh%20Nam — chỉ hiển thị dạng chữ, tối đa 60 ký tự. */
export function guestName() {
  const raw = new URLSearchParams(window.location.search).get('to') ?? '';
  const clean = raw.replace(/\s+/g, ' ').trim().slice(0, 60);
  return clean || 'Quý khách';
}

export const storage = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* trình duyệt trong Zalo/Messenger có thể chặn localStorage */
    }
  },
};
