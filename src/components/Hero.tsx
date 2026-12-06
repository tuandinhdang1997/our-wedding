import { motion } from 'framer-motion';
import { mainEvent, wedding } from '../config/wedding';
import { vnDate } from '../lib/dates';
import { Photo } from './Photo';
import { ArchFrame, Divider, Fill, ease } from './ui';

export function Hero({ ready }: { ready: boolean }) {
  const ev = mainEvent();
  const when = vnDate(ev.start);
  const { groom, bride } = wedding.couple;

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: 1.2, ease, delay },
  });

  return (
    <section id="top" className="relative isolate overflow-hidden bg-espresso text-ivory-dark">
      {/* Nền: chính bức ảnh ấy, phóng to và làm mờ — tạo ánh nắng ấm phía sau khung vòm */}
      <div aria-hidden className="absolute inset-0 -z-10 opacity-30">
        <Photo k="HIE02424" sizes="480px" className="h-full w-full scale-110 blur-2xl" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-espresso/40 via-espresso/70 to-espresso" />

      <div className="mx-auto grid min-h-svh max-w-6xl items-center gap-10 px-6 pt-[9svh] pb-24 lg:grid-cols-[1fr_auto] lg:gap-20 lg:py-16">
        <div className="text-center lg:text-left">
          <motion.p {...rise(0.1)} className="eyebrow text-gold-light">
            {ev.title}
          </motion.p>
          <motion.h1 {...rise(0.25)} className="mt-4 font-script text-[clamp(3.3rem,14vw,6.5rem)] leading-[1.02] font-normal">
            <span className="block">{groom.name}</span>
            <span className="block text-[0.6em] text-gold lg:pl-20">&amp;</span>
            <span className="block lg:pl-10">{bride.name}</span>
          </motion.h1>
          <motion.div {...rise(0.45)}>
            <Divider className="mt-7 lg:justify-start" />
            <p className="mt-6 font-serif text-[1.6rem] tracking-[0.28em] text-ivory-dark lining-nums">
              {when ? `${when.dd} · ${when.mm} · ${when.yyyy}` : <Fill label={`ngày ${ev.title}`} />}
            </p>
            {when && (
              <p className="mt-2 text-sm text-ivory-dark/70">
                {when.weekday} · {when.lunar}
              </p>
            )}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
          transition={{ duration: 1.6, ease, delay: 0.15 }}
          className="mx-auto w-[min(78vw,340px)] lg:w-[min(36vw,440px)]"
        >
          <ArchFrame className="aspect-[2/2.9] w-full" frame="border-gold/50">
            <Photo
              k="HIE02424"
              priority
              sizes="(min-width: 1024px) 440px, 80vw"
              className="h-full w-full"
              imgClassName={ready ? 'motion-safe:animate-kenburns' : ''}
              position="50% 55%"
            />
          </ArchFrame>
        </motion.div>
      </div>

      <a href="#loi-ngo" className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-ivory-dark/60" aria-label="Cuộn xuống">
        <span className="eyebrow text-[10px]">Cuộn xuống</span>
        <span className="relative h-10 w-px overflow-hidden bg-ivory-dark/20">
          <span className="absolute inset-x-0 top-0 h-1/3 bg-gold motion-safe:animate-cue" />
        </span>
      </a>
    </section>
  );
}
