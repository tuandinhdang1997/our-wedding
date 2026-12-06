import { wedding } from '../config/wedding';
import { Photo } from './Photo';
import { Fill, Reveal, SectionHeading } from './ui';

export function Story() {
  return (
    <section id="chuyen-tinh" className="bg-ivory py-24 md:py-32">
      <SectionHeading eyebrow="Chuyện của chúng mình" title="Hành trình yêu thương" />

      <ol className="relative mx-auto mt-16 max-w-5xl px-6">
        {/* đường thời gian: bên trái trên điện thoại, chính giữa trên màn hình lớn */}
        <span aria-hidden className="absolute top-2 bottom-2 left-[2.25rem] w-px bg-champagne md:left-1/2" />
        {wedding.story.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={i} className="relative grid gap-6 pb-16 pl-12 last:pb-0 md:grid-cols-2 md:gap-16 md:pl-0">
              <span aria-hidden className="absolute top-2 left-[calc(0.75rem-7.5px)] size-[15px] rotate-45 border border-gold bg-ivory md:left-1/2 md:-translate-x-1/2">
                <span className="absolute inset-[3px] bg-gold" />
              </span>
              <Reveal className={flip ? 'md:order-2' : ''}>
                <div className={`relative md:max-w-[380px] ${flip ? '' : 'md:ml-auto'}`}>
                  <div aria-hidden className={`absolute inset-0 translate-x-2.5 translate-y-2.5 border border-gold/40 ${flip ? 'md:-translate-x-2.5' : ''}`} />
                  <Photo k={s.photo} sizes="(min-width: 768px) 380px, 85vw" className="relative aspect-[4/5] w-full" position="50% 30%" />
                </div>
              </Reveal>
              <Reveal delay={0.12} className={`self-center ${flip ? 'md:order-1 md:text-right' : ''}`}>
                <p className="eyebrow text-gold-deep">
                  <Fill v={s.date} label="thời gian" />
                </p>
                <h3 className="mt-2 font-serif text-[2rem] leading-tight font-medium">{s.title}</h3>
                <p className="mt-3 text-ink-soft">
                  <Fill v={s.text} label="vài dòng kể lại kỷ niệm này" />
                </p>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
