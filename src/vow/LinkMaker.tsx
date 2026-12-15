import { useState } from 'react';
import { copy } from '../lib/gift';
import { guestLink } from './guest';
import { artUrl } from './ui';

/** Công cụ cho cô dâu chú rể: mở /vow/#tao-link, dán danh sách khách, lấy link riêng từng người. */
export function LinkMaker({ onBack }: { onBack: () => void }) {
  const [text, setText] = useState('');
  const [done, setDone] = useState('');
  const names = [...new Set(text.split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean))];
  const cp = async (id: string, v: string) => {
    await copy(v);
    setDone(id);
    setTimeout(() => setDone(''), 1600);
  };
  return (
    <div className="wrap mk" style={{ backgroundImage: artUrl('paper') }}>
      <h1 className="s2">Tạo link mời</h1>
      <p>Ghi tên khách, mỗi người một dòng. Tên sẽ hiện trên bìa thiệp và điền sẵn vào phần xác nhận.</p>
      <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Anh Nam và Gia đình\nCô Lan\nBạn Hà'} aria-label="Danh sách khách mời" />
      {names.length > 1 && (
        <button type="button" className="rs-send" onClick={() => cp('all', names.map((n) => `${n}: ${guestLink(n)}`).join('\n'))}>
          {done === 'all' ? 'Đã sao chép ✓' : `Sao chép cả ${names.length} link`}
        </button>
      )}
      <ul>
        {names.map((n) => (
          <li key={n}>
            <b>{n}</b>
            <span>{guestLink(n)}</span>
            <div>
              <button type="button" onClick={() => cp(n, guestLink(n))}>
                {done === n ? 'Đã sao chép ✓' : 'Sao chép'}
              </button>
              <a href={guestLink(n)} target="_blank" rel="noreferrer">
                Xem thử
              </a>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="more" onClick={onBack}>
        ← Quay lại thiệp
      </button>
    </div>
  );
}
