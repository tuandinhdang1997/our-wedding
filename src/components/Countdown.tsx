import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { mainEvent } from '../config/wedding';
import { vnDate } from '../lib/dates';
import { useNow } from '../lib/hooks';
import { Photo } from './Photo';
import { Divider, Fill, Reveal } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

export function Countdown() {
  const ev = mainEvent();
  const when = vnDate(ev.start);
  const target = when ? new Date(ev.start).getTime() : null;
  const now = useNow(1000, target !== null);
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  const diff = target === null ? null : Math.max(0, target - now);
  const passed = target !== null && target <= now;
  const units: [string, string][] =
    diff === null
      ? [['--', 'Ngày'], ['--', 'Giờ'], ['--', 'Phút'], ['--', 'Giây']]
      : [
          [String(Math.floor(diff / 86_400_000)), 'Ngày'],
          [pad(Math.floor(diff / 3_600_000) % 24), 'Giờ'],
          [pad(Math.floor(diff / 60_000) % 60), 'Phút'],
          [pad(Math.floor(diff / 1000) % 60), 'Giây'],
        ];

  return (
    <section ref={ref} id="dem-nguoc" className="relative isolate overflow-hidden bg-espresso py-32 text-ivory-dark md:flex md:min-h-svh md:items-center md:py-28">
      <motion.div aria-hidden style={{ y: reduce ? 0 : y }} className="absolute inset-x-0 -top-[14%] -bottom-[14%] -z-10">
        {/* Điện thoại: ảnh phủ kín khung. Máy tính: làm nền mờ cho ảnh rõ nét bên dưới. */}
        <Photo k="HIE02963" sizes="100vw" className="h-full w-full md:scale-110 md:blur-xl" position="50% 42%" alt="" />
      </motion.div>
      {/* Máy tính: ảnh dọc giữ nguyên tỉ lệ ở giữa để thấy trọn cô dâu chú rể, hai mép mờ dần vào nền */}
      <div
        aria-hidden
        className="absolute -top-[10%] bottom-0 left-1/2 -z-10 hidden aspect-[2/3] -translate-x-1/2 [mask-image:linear-gradient(to_right,transparent,black_22%,black_78%,transparent)] md:block"
      >
        <Photo k="HIE02963" sizes="(min-width: 768px) 800px, 1px" className="h-full w-full" alt="" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-espresso/65" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(28_21_17/0.7)_100%)]" />

      <Reveal className="mx-auto w-full max-w-3xl px-6 text-center">
        <p className="eyebrow text-gold-light">{passed ? 'Ngày hạnh phúc' : 'Chỉ còn'}</p>
        {passed ? (
          <p className="mt-6 font-serif text-[2.2rem] leading-snug italic md:text-5xl">Cảm ơn quý khách đã đến chung vui</p>
        ) : (
          <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-6" role="timer" aria-live="off">
            {units.map(([n, label]) => (
              <div key={label} className="flex flex-col items-center">
                <span className="font-serif text-[clamp(2.6rem,11vw,5.5rem)] leading-none font-light text-gold-light lining-nums tabular-nums">{n}</span>
                <span className="eyebrow mt-3 text-[10px] text-ivory-dark/70">{label}</span>
              </div>
            ))}
          </div>
        )}
        <Divider className="mt-10" />
        <p className="eyebrow mt-6 text-gold-light">{ev.title}</p>
        <p className="mt-1 font-serif text-xl tracking-[0.08em] lining-nums">
          {when ? `${when.time} · ${when.weekday}, ${when.dd}.${when.mm}.${when.yyyy}` : <Fill label={`ngày giờ ${ev.title}`} />}
        </p>
      </Reveal>
    </section>
  );
}
