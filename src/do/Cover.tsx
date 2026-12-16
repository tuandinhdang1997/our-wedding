import { useEffect, useRef } from 'react';
import { DEFAULT_GUEST } from '../vow/guest';
import { Art, artUrl, at, k } from './parts';

/** Phong bì đóng, hiện trước khi vào thiệp. Khung thiết kế 420 × 765, vị trí theo mẫu gốc. */
export function Cover({ guest, date, leaving, onOpen }: { guest: string | null; date: string; leaving: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const name = guest ?? DEFAULT_GUEST;
  return (
    <button ref={ref} type="button" className={`cvr ${leaving ? 'out' : ''}`} onClick={leaving ? undefined : onOpen} aria-label={`Trân trọng kính mời ${name}. Chạm để mở thiệp`}>
      <span className="cvr-c" style={{ backgroundImage: artUrl('paper') }}>
        <Art n="cover-frame" className="cvr-f" />
        <Art n="cover-frame" className="cvr-f b" />
        <span className="cvr-b">
          <span className="e c ha up up3" style={{ top: k(110), fontSize: k(26) }}>
            Trân trọng kính mời
          </span>
          <span className="cvr-n e c ht up3" style={{ top: k(141), fontSize: k(name.length > 32 ? 23 : name.length > 22 ? 29 : 38) }}>
            {name}
          </span>
          <Art n="env-closed" className="cvr-e up1" style={at(42, 237, 352)} />
          <Art n="flower-right" className="up2" style={at(-12, 340, 154)} />
          <Art n="flower-left" className="up2" style={at(327, 175, 81)} />
          <span className="e up1" style={at(183, 375, 63, 67)}>
            <Art n="seal" className="beat" style={{ inset: 0, width: '100%' }} />
          </span>
          <Art n="hand" className="cvr-h" style={at(200, 397, 66)} />
          <span className="e c ha up3" style={{ top: k(521), fontSize: k(29), letterSpacing: k(3) }}>
            {date}
          </span>
        </span>
      </span>
    </button>
  );
}
