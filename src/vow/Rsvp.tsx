import { useState, type FormEvent } from 'react';
import { wedding } from '../config/wedding';
import { connected, send } from '../lib/api';

// Cùng cách ghi với form ở trang chính, để hai trang gửi chung về một Google Sheet.
const YES = 'Có, tôi sẽ đến';
const NO = 'Rất tiếc, không thể';

export function Rsvp({ guest }: { guest: string | null }) {
  const [coming, setComing] = useState(true);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? '').trim();
    if (get('website')) {
      setStatus('done'); // bẫy spam: người thật không nhìn thấy ô này
      return;
    }
    setStatus('sending');
    try {
      await send({
        type: 'rsvp',
        name: get('name'),
        phone: '',
        attending: coming ? YES : NO,
        guests: coming ? Number(get('guests')) : 1,
        side: '',
        message: get('message'),
      });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <>
      <h2 className="s2 rs-title a">Xác nhận tham dự</h2>
      <p className="rs-sub a">
        Có bạn đến chung vui là niềm vinh hạnh của gia đình chúng mình.
        {wedding.rsvp.deadline ? ` Bạn phản hồi giúp chúng mình trước ngày ${wedding.rsvp.deadline} nhé!` : ' Bạn báo cho chúng mình biết nhé!'}
      </p>
      {status === 'done' ? (
        <div className="rs-card rs-done" role="status">
          <p className="s2">Cảm ơn bạn!</p>
          <p>
            {coming
              ? 'Chúng mình đã nhận được xác nhận. Hẹn gặp bạn trong ngày vui nhé!'
              : 'Chúng mình đã nhận được lời nhắn. Tiếc là chưa gặp được bạn lần này!'}
          </p>
        </div>
      ) : (
        <form className="rs-card a" onSubmit={submit}>
          <label>
            Tên của bạn
            <input name="name" required maxLength={80} defaultValue={guest ?? ''} placeholder="Ví dụ: Anh Nam & Chị Hà" autoComplete="name" />
          </label>
          <fieldset>
            <legend>Bạn sẽ đến chứ?</legend>
            <button type="button" aria-pressed={coming} onClick={() => setComing(true)}>
              Mình sẽ đến
            </button>
            <button type="button" aria-pressed={!coming} onClick={() => setComing(false)}>
              Tiếc quá, mình bận
            </button>
          </fieldset>
          {coming && (
            <label>
              Số người tham dự
              <select name="guests" defaultValue="2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n}>{n}</option>
                ))}
                <option value="6">Từ 6 người</option>
              </select>
            </label>
          )}
          <label>
            Lời nhắn gửi cô dâu chú rể
            <textarea name="message" rows={3} maxLength={300} placeholder="Gửi đôi lời chúc…" />
          </label>
          <input name="website" className="sr" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" className="rs-send" disabled={!connected || status === 'sending'}>
            {status === 'sending' ? 'Đang gửi…' : 'Gửi xác nhận'}
          </button>
          {!connected && (
            <p className="rs-note">{import.meta.env.DEV ? 'Form chưa kết nối Google Sheet — xem README, mục 3.' : 'Tính năng xác nhận sẽ sớm được mở.'}</p>
          )}
          {status === 'error' && (
            <p className="rs-note" role="alert">
              Chưa gửi được. Bạn kiểm tra mạng rồi thử lại giúp chúng mình nhé.
            </p>
          )}
        </form>
      )}
    </>
  );
}
