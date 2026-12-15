import { useState } from 'react';
import { wedding, type GiftAccount } from '../config/wedding';
import { copy, qrUrl } from '../lib/gift';
import { Close, Missing, Overlay } from './ui';

function Account({ g }: { g: GiftAccount }) {
  const [ok, setOk] = useState(false);
  const qr = qrUrl(g);
  return (
    <div className="gf-c">
      <p className="cap">{g.label}</p>
      {qr ? (
        <img className="gf-q" src={qr} alt={`Mã QR chuyển khoản — ${g.label}`} />
      ) : (
        import.meta.env.DEV && (
          <div className="gf-q">
            <Missing v="" label="mã QR" />
          </div>
        )
      )}
      <p>
        <Missing v={g.bankName} label="ngân hàng" />
      </p>
      <p className="gf-n">
        <Missing v={g.accountNumber} label="số tài khoản" />
      </p>
      <p className="cap">
        <Missing v={g.accountName} label="chủ tài khoản" />
      </p>
      <button
        type="button"
        className="more"
        disabled={!g.accountNumber}
        onClick={async () => {
          await copy(g.accountNumber);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        }}
      >
        <span aria-live="polite">{ok ? 'Đã sao chép ✓' : 'Sao chép số tài khoản'}</span>
      </button>
    </div>
  );
}

export function GiftBox({ onClose }: { onClose: () => void }) {
  // Trên trang thật chỉ hiện tài khoản đã điền; khi chạy trên máy thì hiện cả ô còn thiếu.
  const list = wedding.gifts.filter((g) => g.accountNumber || g.qrImage || import.meta.env.DEV);
  return (
    <Overlay label="Hộp mừng cưới" className="gf" onClose={onClose}>
      <div className="gf-in">
        <h2 className="s2">Hộp mừng cưới</h2>
        <p className="gf-s">Cảm ơn bạn đã thương mến chúng mình. Nếu chưa tiện đến chung vui, bạn có thể gửi lời chúc qua đây.</p>
        {list.map((g) => (
          <Account key={g.label} g={g} />
        ))}
        <Close onClick={onClose} />
      </div>
    </Overlay>
  );
}
