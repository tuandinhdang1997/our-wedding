import { useEffect, useRef, useState } from 'react';

// Cặp chibi cô dâu chú rể đứng ở góc phải phần cuối trang, cúi chào khách.
// Hình vẽ vector; chuyển động cúi chào nằm ở các class ch-* trong vow.css.

const LINE = '#4b352e';
const SKIN = '#fde4d4';
const HAIR = '#352723';
const SHINE = '#5f483f';

const FACE = 'M-79 128C-82 68 82 68 79 128C82 178 50 209 0 209C-50 209-82 178-79 128Z';

function Flower({ x, y, r, c, d = '#f6cf7a' }: { x: number; y: number; r: number; c: string; d?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy={-r * 0.58} rx={r * 0.46} ry={r * 0.56} fill={c} stroke={LINE} strokeWidth="1.3" transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.3} fill={d} />
    </g>
  );
}

function Rose({ x, y, r, c, s }: { x: number; y: number; r: number; c: string; s: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c} stroke={LINE} strokeWidth="1.8" />
      <path d={`M${-r * 0.5} ${r * 0.05}A${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.42} ${r * 0.3}M${-r * 0.2} ${r * 0.12}A${r * 0.24} ${r * 0.24} 0 1 1 ${r * 0.2} ${r * 0.14}`} fill="none" stroke={s} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

const Leaf = ({ x, y, a, l = 18 }: { x: number; y: number; a: number; l?: number }) => (
  <path d={`M0 0Q${l * 0.5} ${-l * 0.42} ${l} 0Q${l * 0.5} ${l * 0.42} 0 0Z`} fill="#9dbb8d" stroke={LINE} strokeWidth="1.5" transform={`translate(${x} ${y}) rotate(${a})`} />
);

function Eyes({ lash }: { lash?: boolean }) {
  return (
    <>
      <g className="ch-open">
        {[-36, 36].map((x) => (
          <g key={x} transform={`translate(${x} 146)`}>
            <ellipse rx="11.5" ry="14.5" fill="#3a2823" />
            <ellipse cy="6" rx="7.5" ry="6.5" fill="#7b5546" />
            <circle cx="-3.6" cy="-5.6" r="4.6" fill="#fff" />
            <circle cx="4.2" cy="4.6" r="2.3" fill="#fff" />
            {lash && <path d={x < 0 ? 'M-10-9L-17-13M-11.5-4L-18.5-5.500' : 'M10-9L17-13M11.500-4L18.500-5.500'} stroke="#3a2823" strokeWidth="2.6" strokeLinecap="round" />}
          </g>
        ))}
      </g>
      <g className="ch-shut" fill="none" stroke="#3a2823" strokeWidth="4" strokeLinecap="round">
        {[-36, 36].map((x) => (
          <g key={x} transform={`translate(${x} 148)`}>
            <path d="M-12 3Q0-11 12 3" />
            {lash && <path d={x < 0 ? 'M-11 1L-17-3' : 'M11 1L17-3'} strokeWidth="2.6" />}
          </g>
        ))}
      </g>
    </>
  );
}

const Blush = () => (
  <>
    {[-57, 57].map((x) => (
      <ellipse key={x} cx={x} cy="174" rx="13.500" ry="8" fill="#f8a39b" opacity=".62" />
    ))}
  </>
);

function Groom() {
  const suit = '#e7d0af';
  const dark = '#d5b88f';
  return (
    <g stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <g>
        <ellipse cx="-24" cy="421" rx="23" ry="11.500" fill="#6d4c3b" />
        <ellipse cx="24" cy="421" rx="23" ry="11.500" fill="#6d4c3b" />
        <path d="M-44 316L-43 406Q-43 413-35 413H-9Q-3 413-2.500 406L0 346L2.500 406Q3 413 9 413H35Q43 413 43 406L44 316Z" fill={dark} />
        <path d="M-23 350V402M23 350V402" stroke="#b99a70" strokeWidth="2" fill="none" />
      </g>
      <g className="ch-up">
        <path d="M-50 230Q-71 240-76 270L-88 300Q-90 311-79 314Q-69 316-65 306L-48 268Z" fill={suit} />
        <path d="M-25 214Q-60 218-62 252L-56 331Q-55 339-46 339H-7L0 324L7 339H46Q55 339 56 331L62 252Q60 218 25 214Z" fill={suit} />
        <path d="M-19 212L0 284L19 212Z" fill="#fff" />
        <path d="M-16 246L0 292L16 246L11 240L0 262L-11 240Z" fill={dark} strokeWidth="2" />
        <path d="M-6 224H6L3.500 233L7.500 258L0 268L-7.500 258L-3.500 233Z" fill="#b5885b" strokeWidth="2" />
        <path d="M-25 214L-17 211L0 284L-15 270L-33 246L-24 240Z" fill={dark} strokeWidth="2.400" />
        <path d="M25 214L17 211L0 284L15 270L33 246L24 240Z" fill={dark} strokeWidth="2.400" />
        <circle cx="65" cy="318" r="10" fill={SKIN} />
        <path d="M51 231Q76 238 79 272L77 308Q65 314 53 308L52 262" fill={suit} />
        <circle cx="0" cy="300" r="3" fill="#9c744c" stroke="none" />
        <circle cx="0" cy="314" r="3" fill="#9c744c" stroke="none" />
        <Leaf x={33} y={262} a={70} l={15} />
        <Leaf x={33} y={262} a={120} l={13} />
        <Flower x={34} y={256} r={11} c="#fff" />
      </g>
      <g className="ch-hd">
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <ellipse cx="81" cy="148" rx="13" ry="16" fill={SKIN} />
            <path d="M80 140Q88 146 81 156" fill="none" stroke="#e6ae98" strokeWidth="2.400" />
          </g>
        ))}
        <path d={FACE} fill={SKIN} />
        <g clipPath="url(#ch-face)" stroke="none">
          <g className="ch-ft">
            <Blush />
            <Eyes />
            <path d="M-50 121Q-38 113-25 118M50 121Q38 113 25 118" fill="none" stroke={HAIR} strokeWidth="4.500" />
            <path d="M-3 166Q0 169 3 166" fill="none" stroke="#e0a28c" strokeWidth="3" />
            <path d="M-13 179Q0 193 13 179" fill="none" stroke={LINE} strokeWidth="3.400" />
            <g fill="rgb(255 255 255 / .16)" stroke="#6a554b" strokeWidth="3.400">
              <rect x="-60" y="126" width="46" height="41" rx="15" />
              <rect x="14" y="126" width="46" height="41" rx="15" />
              <path d="M-14 142Q0 135 14 142M-60 140L-80 136M60 140L80 136" fill="none" />
            </g>
          </g>
        </g>
        <path d={FACE} fill="none" />
        <g className="ch-hr">
          <path d="M-82 146C-100 92-84 44-34 34C-14 12 58 12 78 50C102 70 94 116 82 146C80 130 76 116 69 103C50 101 34 93 23 78C10 97-26 109-60 104C-70 115-78 130-82 146Z" fill={HAIR} />
          <path d="M-60 72Q-46 50-18 46M2 38Q34 32 54 50M-40 88Q-22 88-6 80" fill="none" stroke={SHINE} strokeWidth="4.500" />
        </g>
      </g>
    </g>
  );
}

/** Voan nằm sau cả hai người, để không phủ mờ chú rể. */
const Veil = () => (
  <g strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <g className="ch-vl">
      <path d="M-46 52C-112 92-132 250-126 408Q-112 424-96 412Q-82 426-66 414H66Q82 426 96 412Q112 424 126 408C132 250 112 92 46 52Z" fill="#fff" fillOpacity=".78" stroke="#cfc3bb" strokeWidth="2.400" />
      <path d="M-92 150C-106 230-110 320-106 396M92 150C106 230 110 320 106 396" fill="none" stroke="#ddd3cc" strokeWidth="2.200" />
    </g>
  </g>
);

function Bride() {
  return (
    <g stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <g className="ch-hd">
        <path d="M-84 132C-100 18 100 18 84 132C94 176 96 216 82 250Q70 262 58 250L54 232H-54L-58 250Q-70 262-82 250C-96 216-94 176-84 132Z" fill={HAIR} />
      </g>
      <g>
        <path d="M-31 316C-62 338-108 388-117 424Q-106 434-94 427Q-82 438-70 430Q-58 441-46 433Q-34 443-23 435Q-12 444 0 436Q12 444 23 435Q34 443 46 433Q58 441 70 430Q82 438 94 427Q106 434 117 424C108 388 62 338 31 316Z" fill="#fffdfa" />
        <path d="M-18 336C-32 366-44 396-50 420M18 336C32 366 44 396 50 420M0 340V424M-40 342C-62 366-78 392-86 414M40 342C62 366 78 392 86 414" fill="none" stroke="#e9ddd2" strokeWidth="2.600" />
        <g stroke="none" fill="#f3dfd0">
          {[[-72, 402], [-34, 408], [34, 408], [72, 402], [-24, 376], [24, 376], [0, 400], [-54, 378], [54, 378]].map(([x, y]) => (
            <path key={`${x},${y}`} d="M0-5.500Q2-1.500 5.500 0Q2 1.500 0 5.500Q-2 1.500-5.500 0Q-2-1.500 0-5.500Z" transform={`translate(${x} ${y})`} />
          ))}
        </g>
      </g>
      <g className="ch-up">
        <path d="M44 232Q64 240 72 268L86 298Q90 309 80 313Q70 316 64 307L42 266Z" fill={SKIN} />
        <path d="M-17 200V216Q-50 220-52 246L-42 262H42L52 246Q50 220 17 216V200Z" fill={SKIN} />
        <path d="M-38 244Q-19 234 0 246Q19 234 38 244L31 318Q0 327-31 318Z" fill="#fffdfa" />
        <path d="M-34 258Q0 268 34 258M-30 308Q0 316 30 308" fill="none" stroke="#e6d3c2" strokeWidth="2.600" />
        <path d="M-24 224Q0 240 24 224" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="0.1 7" />
        <path d="M-46 232Q-67 244-65 274Q-62 298-34 303L-24 290Q-42 282-43 262Z" fill={SKIN} />
        <Leaf x={-30} y={286} a={200} />
        <Leaf x={8} y={284} a={-25} />
        <Leaf x={-26} y={272} a={235} />
        <Leaf x={2} y={304} a={35} />
        <path d="M-14 306L-22 330M-8 306L-6 332" stroke="#e8b4ae" strokeWidth="4" />
        <Rose x={-26} y={294} r={11.5} c="#fbe3df" s="#d99a93" />
        <Rose x={4} y={294} r={11.5} c="#fff7ee" s="#d8b596" />
        <Rose x={-11} y={280} r={12} c="#f6bfba" s="#c97f78" />
        <Rose x={-11} y={301} r={11.5} c="#fff" s="#d9bfae" />
        <circle cx="-36" cy="304" r="9.500" fill={SKIN} />
      </g>
      <g className="ch-hd">
        <path d={FACE} fill={SKIN} />
        <g clipPath="url(#ch-face)" stroke="none">
          <g className="ch-ft">
            <Blush />
            <Eyes lash />
            <path d="M-47 120Q-37 114-26 118M47 120Q37 114 26 118" fill="none" stroke="#5f483f" strokeWidth="3.200" />
            <path d="M-3 167Q0 170 3 167" fill="none" stroke="#e0a28c" strokeWidth="3" />
            <path d="M-11 180Q0 193 11 180Q0 184-11 180Z" fill="#e0706c" stroke="#b9544f" strokeWidth="2.400" strokeLinejoin="round" />
          </g>
        </g>
        <path d={FACE} fill="none" />
        <path d="M-80 120C-90 150-86 186-76 214Q-66 206-70 186Q-72 154-64 126ZM80 120C90 150 86 186 76 214Q66 206 70 186Q72 154 64 126Z" fill={HAIR} />
        <g className="ch-hr">
          <path d="M-83 142C-98 72-58 26 0 26C58 26 98 72 83 142C81 126 70 113 50 105C30 98 10 91 0 76C-10 91-30 98-50 105C-70 113-81 126-83 142Z" fill={HAIR} />
          <path d="M-62 84Q-50 58-24 48M62 84Q50 58 24 48" fill="none" stroke={SHINE} strokeWidth="4.500" />
        </g>
        <g className="ch-cr">
          <Leaf x={-62} y={66} a={150} l={17} />
          <Leaf x={62} y={66} a={30} l={17} />
          <Leaf x={-30} y={40} a={215} l={15} />
          <Leaf x={30} y={40} a={-35} l={15} />
          <Flower x={-55} y={62} r={12} c="#fff" />
          <Flower x={55} y={62} r={12} c="#fff" />
          <Flower x={-30} y={45} r={13.5} c="#f9cdc8" />
          <Flower x={30} y={45} r={13.5} c="#f9cdc8" />
          <Flower x={0} y={38} r={15.5} c="#fff" />
        </g>
      </g>
    </g>
  );
}

export function Chibi() {
  const ref = useRef<SVGSVGElement>(null);
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setGo(e.isIntersecting), { threshold: 0.5 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 456 452" className={`chibi ${go ? 'go' : ''}`} role="img" aria-label="Cô dâu và chú rể chibi nắm tay nhau cúi chào">
      <defs>
        <clipPath id="ch-face">
          <path d={FACE} />
        </clipPath>
      </defs>
      <ellipse cx="230" cy="430" rx="200" ry="15" fill="#000" opacity=".28" />
      <g transform="translate(138 0)" className="ch-b">
        <Veil />
      </g>
      <g transform="translate(330 0)" className="ch-g">
        <Groom />
      </g>
      <g transform="translate(138 0)" className="ch-b">
        <Bride />
      </g>
      {/* Hai bàn tay nắm nhau vẽ trên cùng */}
      <g stroke={LINE} strokeWidth="3" fill={SKIN}>
        <circle cx="227" cy="311" r="10.500" />
        <circle cx="238" cy="313" r="10.500" />
        <path d="M231 309Q236 305 241 309" fill="none" strokeWidth="2" />
      </g>
    </svg>
  );
}
