import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { mainEvent, wedding } from '../config/wedding';
import { connected, loadWishes, send, type Wish } from '../lib/api';
import { vnDate } from '../lib/dates';
import { useNow } from '../lib/hooks';
import { Img } from '../vow/ui';

const DIR = `${import.meta.env.BASE_URL}do/`;
export const artUrl = (n: string) => `url(${DIR}${n}.webp)`;
/** k(39) = 39px trên khung thiết kế rộng 420 (biến --k trong do.css). */
export const k = (n: number) => `calc(var(--k) * ${n})`;
export const at = (x: number, y: number, w: number, h?: number): CSSProperties => ({ left: k(x), top: k(y), width: k(w), ...(h ? { height: k(h) } : {}) });

export const Art = ({ n, className = '', style }: { n: string; className?: string; style?: CSSProperties }) => (
  <img src={`${DIR}${n}.webp`} alt="" aria-hidden="true" draggable={false} decoding="async" className={`e ${className}`} style={style} />
);

/** Cánh hoa rơi trên ảnh mở đầu. Chỉ chạy khi ảnh đang hiện trên màn hình. */
export function Petals() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext('2d');
    if (!c || !g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const R = Math.random;
    const tones = ['#f3b9b4', '#e99a97', '#f8d3cb', '#d97d80', '#fbe3dc'];
    const P = Array.from({ length: innerWidth < 900 ? 22 : 40 }, () => ({ x: R(), y: R(), z: 0.45 + R() * 0.9, a: R() * 7, s: 0.6 + R() * 1.4, p: R() * 7, c: tones[Math.floor(R() * tones.length)] }));
    let raf = 0;
    let last = 0;
    const frame = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const size = Math.max(6, Math.min(w, 1500) / 95);
      for (const q of P) {
        q.y += (dt * (0.045 + 0.05 * q.z) * 700) / h;
        q.x += dt * (0.018 + 0.016 * Math.sin(t / 1400 + q.p));
        q.a += dt * q.s;
        if (q.y > 1.05) {
          q.y = -0.05;
          q.x = R() * 1.1 - 0.1;
        }
        if (q.x > 1.05) q.x = -0.05;
        g.save();
        g.translate(q.x * w, q.y * h);
        g.rotate(q.a);
        g.scale(q.z, q.z * (0.35 + 0.65 * Math.abs(Math.cos(t / 900 + q.p)))); // lật nghiêng khi rơi
        g.globalAlpha = 0.55 + 0.4 * Math.min(1, q.z);
        g.fillStyle = q.c;
        g.beginPath();
        g.moveTo(0, -size);
        g.bezierCurveTo(size * 0.95, -size * 0.75, size * 0.8, size * 0.7, 0, size);
        g.bezierCurveTo(-size * 0.8, size * 0.7, -size * 0.95, -size * 0.75, 0, -size);
        g.fill();
        g.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(c);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return <canvas ref={ref} className="fill" aria-hidden="true" />;
}

export function Count({ start }: { start: string }) {
  const now = useNow(1000);
  const left = Math.max(0, new Date(start).getTime() - now);
  const p = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];
  return (
    <div className="do-cd bg a left" role="timer" aria-label={`Còn ${p[0]} ngày ${p[1]} giờ ${p[2]} phút`}>
      {p.map((n, i) => (
        <span key={i}>
          {String(n).padStart(2, '0')}
        </span>
      ))}
    </div>
  );
}

/** Album trượt ngang: vuốt, bấm mũi tên hoặc bấm ảnh nhỏ. */
export function Slider({ keys, onOpen }: { keys: string[]; onOpen: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const center = (box: HTMLElement | null, n: number) => {
    const el = box?.children[n] as HTMLElement | undefined;
    if (box && el) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  };
  const go = (n: number) => center(track.current, (n + keys.length) % keys.length);
  useEffect(() => center(thumbs.current, i), [i]);
  const onScroll = () => {
    const b = track.current;
    if (!b) return;
    const mid = b.scrollLeft + b.clientWidth / 2;
    let best = 0;
    [...b.children].forEach((c, n) => {
      const d = (m: number) => Math.abs((b.children[m] as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - mid);
      if (d(n) < d(best)) best = n;
    });
    setI(best);
  };
  return (
    <div className="sl">
      <div className="sl-t" ref={track} onScroll={onScroll}>
        {keys.map((key, n) => (
          <Img key={key} k={key} sizes="(min-width: 900px) 420px, 100vw" className={n === i ? 'on' : ''} onClick={() => (n === i ? onOpen() : go(n))} />
        ))}
      </div>
      <button type="button" className="sl-a p" onClick={() => go(i - 1)} aria-label="Ảnh trước">
        ‹
      </button>
      <button type="button" className="sl-a n" onClick={() => go(i + 1)} aria-label="Ảnh sau">
        ›
      </button>
      <div className="sl-s" ref={thumbs}>
        {keys.map((key, n) => (
          <button key={key} type="button" className={n === i ? 'on' : ''} onClick={() => go(n)} aria-label={`Xem ảnh ${n + 1}`}>
            <Img k={key} sizes="120px" alt="" position="50% 45%" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Ghi kèm ngày lễ, ví dụ "Nhà Trai (17/01)": Google Sheet dùng chung với thiệp nhà gái. */
const day = vnDate(mainEvent().start);
const DAY = day ? ` (${day.dd}/${day.mm})` : '';

export function Form({ guest, gift }: { guest: string | null; gift?: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [coming, setComing] = useState('');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (n: string) => String(fd.get(n) ?? '').trim();
    if (get('website')) {
      setStatus('done'); // bẫy spam: người thật không nhìn thấy ô này
      return;
    }
    setStatus('sending');
    try {
      await send({ type: 'rsvp', name: get('name'), phone: '', attending: get('attending'), guests: Number(get('guests')) || 1, side: get('side'), message: get('message') });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };
  return (
    <div className="do-form">
      <p className="do-ask a">
        Hãy xác nhận sự có mặt của bạn để chúng mình chuẩn bị đón tiếp một cách chu đáo nhất.
        {wedding.rsvp.deadline && ` Bạn phản hồi trước ngày ${wedding.rsvp.deadline} nhé.`}
        <br />
        Trân trọng!
      </p>
      {status === 'done' ? (
        <p className="do-ok" role="status">
          <b className="ec">Cảm ơn bạn!</b>
          Chúng mình đã nhận được lời nhắn của bạn rồi nhé.
        </p>
      ) : (
        <form onSubmit={submit} className="a">
          <input name="name" required maxLength={80} defaultValue={guest ?? ''} placeholder="Tên của bạn" aria-label="Tên của bạn" autoComplete="name" />
          <textarea name="message" rows={4} maxLength={300} placeholder="Gửi lời nhắn đến cô dâu chú rể" aria-label="Lời nhắn đến cô dâu chú rể" />
          <select name="attending" required value={coming} onChange={(e) => setComing(e.target.value)} aria-label="Bạn sẽ đến chứ?">
            <option value="" disabled>
              Bạn sẽ đến chứ?
            </option>
            <option value="Có, tôi sẽ đến">Tôi chắc chắn sẽ đến</option>
            <option value="Rất tiếc, không thể">Xin lỗi, tôi bận rồi!</option>
          </select>
          {!coming.startsWith('Rất') && <input name="guests" type="number" min={1} max={10} inputMode="numeric" placeholder="Số lượng tham dự cùng?" aria-label="Số lượng tham dự" />}
          <select name="side" defaultValue={`Nhà Trai${DAY}`} aria-label="Bạn là khách mời của ai?">
            <option value="" disabled>
              Bạn là khách mời của ai?
            </option>
            <option value={`Nhà Gái${DAY}`}>Khách mời cô dâu</option>
            <option value={`Nhà Trai${DAY}`}>Khách mời chú rể</option>
          </select>
          <input name="website" className="sr" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button type="submit" className="do-btn" disabled={!connected || status === 'sending'}>
            {status === 'sending' ? 'Đang gửi…' : 'Gửi lời nhắn & xác nhận'}
          </button>
          {status === 'error' && (
            <p className="do-note" role="alert">
              Chưa gửi được. Bạn kiểm tra mạng rồi thử lại giúp chúng mình nhé.
            </p>
          )}
        </form>
      )}
      {gift && (
        <button type="button" className="do-btn a" onClick={gift}>
          Gửi quà mừng cưới
        </button>
      )}
      {!connected && <p className="do-note">{import.meta.env.DEV ? 'Form chưa kết nối Google Sheet — xem README, mục 3.' : 'Tính năng xác nhận sẽ sớm được mở.'}</p>}
    </div>
  );
}

/** Lời chúc thật, đã duyệt, lấy từ Google Sheet. Chưa có lời nào thì ẩn cả phần này trên trang thật. */
export function Wishes() {
  const [list, setList] = useState<Wish[]>([]);
  useEffect(() => {
    loadWishes()
      .then(setList)
      .catch(() => {});
  }, []);
  if (!list.length && !import.meta.env.DEV) return null;
  return (
    <section className="sec do-wish">
      <h2>Your wishes</h2>
      <p className="do-wish-s">Messages from our loved ones</p>
      <div>
        {list.length ? (
          list.map((w, i) => (
            <article key={i}>
              <b>{w.name}</b>
              <p>{w.message}</p>
            </article>
          ))
        ) : (
          <article>
            <mark>[Chưa có lời chúc: phần này tự hiện khi đã kết nối Google Sheet và có lời chúc được duyệt]</mark>
          </article>
        )}
      </div>
    </section>
  );
}
