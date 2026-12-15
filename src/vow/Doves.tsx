import { useEffect, useRef } from 'react';

/** Đàn bồ câu cắp tà voan bay ngang màn hình. Không chắn thao tác bấm, không bay khi khách đang gõ hoặc xem album. */
export function Doves({ every }: { every: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stop = () => {};
    let gone = false;
    const blocked = () => !!document.querySelector('[data-overlay]') || !!document.activeElement?.matches('input, textarea, select');
    // Tải riêng sau khi mở thiệp để không làm chậm lúc vào trang
    import('./doves/flight').then((m) => {
      if (!gone) stop = m.startDoves(root, every, blocked);
    });
    return () => {
      gone = true;
      stop();
    };
  }, [every]);
  return <div ref={ref} className="doves" aria-hidden="true" />;
}
