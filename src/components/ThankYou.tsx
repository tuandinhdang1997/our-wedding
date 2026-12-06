import { wedding } from '../config/wedding';
import { Photo } from './Photo';
import { ArchFrame, Divider, Reveal } from './ui';

export function ThankYou() {
  return (
    <>
      <section id="cam-on" className="bg-cream px-6 py-24 text-center md:py-32">
        <Reveal className="mx-auto w-[min(72vw,340px)]">
          <ArchFrame className="aspect-[3/4] w-full">
            <Photo k="HAN09669" sizes="(min-width: 768px) 340px, 72vw" className="h-full w-full" position="50% 30%" />
          </ArchFrame>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-12 font-script text-[4.5rem] leading-none text-ink md:text-[5.5rem]">Cảm ơn</p>
          <p className="mx-auto mt-6 max-w-md text-ink-soft">
            Cảm ơn quý khách đã dành thời gian ghé thăm thiệp cưới của chúng mình. Sự hiện diện và lời chúc phúc của quý khách là niềm vinh
            hạnh cho gia đình chúng tôi.
          </p>
          <Divider className="mt-8" />
          <p className="mt-6 font-script text-5xl text-gold-deep">{wedding.couple.short}</p>
        </Reveal>
      </section>

      <footer className="bg-espresso px-6 py-12 text-center text-ivory-dark/60">
        <p className="font-serif text-2xl tracking-[0.3em] text-ivory-dark">
          T<span className="text-gold"> &amp; </span>L
        </p>
        <p className="mt-4 text-xs leading-relaxed">
          Nhạc nền: {wedding.music.map((t) => `${t.title} — ${t.artist}`).join(' · ')}
        </p>
      </footer>
    </>
  );
}
