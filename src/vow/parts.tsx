import { vow } from '../config/vow';
import { useNow } from '../lib/hooks';
import { useMusic } from '../lib/music';
import { Art, Img, box, r } from './ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const d2 = (n: number) => String(n).padStart(2, '0');

export function Countdown({ start }: { start: string }) {
  const now = useNow(1000);
  const left = Math.max(0, new Date(start).getTime() - now);
  const p = [Math.floor(left / 864e5), Math.floor(left / 36e5) % 24, Math.floor(left / 6e4) % 60, Math.floor(left / 1e3) % 60];
  return (
    <div className="e count or a" style={{ top: r(172) }} role="timer" aria-label={`Còn ${p[0]} ngày ${p[1]} giờ ${p[2]} phút`}>
      {p.map((n, i) => (
        <span key={i}>
          <b>{d2(n)}</b>
          <small>{['ngày', 'giờ', 'phút', 'giây'][i]}</small>
        </span>
      ))}
    </div>
  );
}

export function Calendar({ y, m, d }: { y: number; m: number; d: number }) {
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // tuần bắt đầu từ thứ Hai
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return (
    <div className="cal a" role="img" aria-label={`Lịch tháng ${m} năm ${y}, khoanh ngày ${d}`}>
      {DAYS.map((x) => (
        <span key={x} className="cal-h">
          {x}
        </span>
      ))}
      {Array.from({ length: lead }, (_, i) => (
        <span key={`b${i}`} />
      ))}
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={i + 1 === d ? 'cal-d' : ''}>
          {i + 1 === d && (
            <svg viewBox="0 0 32 29" aria-hidden="true">
              <path d="M16 28C6 20 1 15 1 8.6 1 4 4.5 1 8.6 1c3.100 0 5.900 1.700 7.400 4.600C17.500 2.700 20.300 1 23.400 1 27.500 1 31 4 31 8.600 31 15 26 20 16 28Z" />
            </svg>
          )}
          <i>{i + 1}</i>
        </span>
      ))}
    </div>
  );
}

export function Envelope() {
  // Viền ren dọc hai mép nắp phong bì
  const edge = (x0: number, y0: number, x1: number, y1: number) =>
    Array.from({ length: 19 }, (_, i) => [x0 + ((x1 - x0) * i) / 18, y0 + ((y1 - y0) * i) / 18]);
  const dots = [...edge(62, 204, 193, 46), ...edge(193, 46, 324, 204)];
  return (
    <div className="e a env-b">
      <svg className="env" viewBox="0 0 390 427" aria-hidden="true">
        <defs>
          <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dcdcdb" />
            <stop offset="1" stopColor="#c4c4c3" />
          </linearGradient>
          <filter id="ds" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="5" stdDeviation="8" floodOpacity=".38" />
          </filter>
        </defs>
        <g filter="url(#ds)">
          {dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="7.5" fill="#f6f6f5" stroke="#d9d9d7" strokeWidth=".6" />
          ))}
          {dots.map(([x, y], i) => (
            <circle key={`h${i}`} cx={x} cy={y - 2.5} r="1.6" fill="#8d8f90" opacity=".55" />
          ))}
          <path d="M62 204 193 46 324 204V362H62Z" fill="url(#fl)" />
        </g>
      </svg>
      <div className="pola">
        <Img k={vow.where.polaroid} sizes="(min-width: 900px) 340px, 200px" position="50% 22%" />
      </div>
      <svg className="env" viewBox="0 0 390 427" aria-hidden="true">
        <defs>
          <linearGradient id="pk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#f0f0ef" />
          </linearGradient>
          <filter id="ds2" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="-1" stdDeviation="3" floodOpacity=".28" />
          </filter>
        </defs>
        <g filter="url(#ds2)">
          <path d="M62 204 146 274 62 362Z" fill="#f3f3f2" />
          <path d="M324 204 240 274 324 362Z" fill="#ededec" />
          <path d="M62 362 142 273Q152 264 166 264H220Q234 264 244 273L324 362Z" fill="url(#pk)" />
        </g>
        <path d="M62 362 142 273M324 362 244 273" stroke="#d3d3d1" strokeWidth=".8" fill="none" />
      </svg>
      <Art n="seal" className="pulse" style={box(168, 246, 50)} />
      <Art n="dahlia" style={box(216, 232, 166)} />
    </div>
  );
}

export function Reel({ keys, rev, speed }: { keys: string[]; rev?: boolean; speed: number }) {
  return (
    <div className="reel">
      <div className={`reel-t ${rev ? 'rev' : ''}`} style={{ animationDuration: `${speed}s` }}>
        {[...keys, ...keys].map((k, i) => (
          <Img key={i} k={k} sizes="(min-width: 900px) 260px, 180px" alt={i < keys.length ? undefined : ''} />
        ))}
      </div>
    </div>
  );
}

export function MusicButton() {
  const m = useMusic();
  return (
    <button type="button" className={`mus ${m.playing ? 'on' : ''}`} onClick={m.toggle} aria-label={m.playing ? 'Tắt nhạc' : 'Bật nhạc'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.2L12 18.500v-13L7.200 9.500H4Z" />
        {m.playing ? <path d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.800a7.500 7.500 0 0 1 0 10.400" /> : <path d="m16 9.800 4.500 4.500m0-4.500L16 14.300" />}
      </svg>
    </button>
  );
}

export const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M12 2a7.200 7.200 0 0 0-7.200 7.200C4.800 14.600 12 22 12 22s7.200-7.400 7.200-12.800A7.200 7.200 0 0 0 12 2Zm0 9.800a2.600 2.600 0 1 1 0-5.200 2.600 2.600 0 0 1 0 5.200Z"
    />
  </svg>
);

export const GiftIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.500 8.500h17v4h-17zM5 12.500h14V21H5zM12 8.500V21M12 8.500S10.800 3.500 8 3.500a2.300 2.300 0 0 0-2.300 2.400C5.700 8 8 8.500 12 8.500Zm0 0s1.200-5 4-5a2.300 2.300 0 0 1 2.300 2.400C18.300 8 16 8.500 12 8.500Z" />
  </svg>
);
