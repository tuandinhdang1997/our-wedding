import { wedding } from '../config/wedding';
import { Photo } from './Photo';
import { ArchFrame, Fill, Reveal, SectionHeading } from './ui';

function Person({ role, p, delay }: { role: string; p: typeof wedding.couple.groom; delay: number }) {
  return (
    <Reveal delay={delay} className="flex flex-col items-center text-center">
      <ArchFrame className="aspect-[3/4.3] w-[min(72vw,320px)]">
        <Photo k={p.photo} sizes="(min-width: 768px) 320px, 72vw" className="h-full w-full" position="50% 16%" />
      </ArchFrame>
      <p className="eyebrow mt-10 text-gold-deep">{role}</p>
      <p className="mt-1 font-script text-[3.4rem] leading-tight text-ink">{p.name}</p>
      <p className="mt-1 font-serif text-xl text-ink">
        <Fill v={p.fullName} label="họ tên đầy đủ" />
      </p>
      {/* Vai vế (vd "Trưởng nam"): để trống trong wedding.ts thì dòng này không hiện */}
      {p.title && <p className="mt-1 text-sm text-ink-soft italic">{p.title}</p>}
    </Reveal>
  );
}

export function Couple() {
  const { groom, bride } = wedding.couple;
  return (
    <section id="cap-doi" className="bg-cream py-24 md:py-32">
      <SectionHeading eyebrow="Cô dâu & Chú rể" title="Hai trái tim, một lời hứa" />

      <div className="mx-auto mt-16 grid max-w-5xl items-start gap-16 px-6 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <Person role="Chú rể" p={groom} delay={0} />
        <div aria-hidden className="hidden self-center font-script text-7xl text-gold md:block">
          &amp;
        </div>
        <Person role="Cô dâu" p={bride} delay={0.15} />
      </div>

      <div className="mx-auto mt-20 grid max-w-4xl gap-10 px-6 sm:grid-cols-2">
        {wedding.families.map((f, i) => (
          <Reveal key={f.side} delay={i * 0.12} className="border-t border-champagne pt-8 text-center">
            <p className="eyebrow text-gold-deep">{f.side}</p>
            <dl className="mt-4 space-y-1.5">
              <div>
                <dt className="sr-only">Bố</dt>
                <dd className="font-serif text-xl">
                  Ông <Fill v={f.father} label={`tên bố ${f.side === 'Nhà Trai' ? 'chú rể' : 'cô dâu'}`} />
                </dd>
              </div>
              <div>
                <dt className="sr-only">Mẹ</dt>
                <dd className="font-serif text-xl">
                  Bà <Fill v={f.mother} label={`tên mẹ ${f.side === 'Nhà Trai' ? 'chú rể' : 'cô dâu'}`} />
                </dd>
              </div>
              {f.address && (
                <div className="pt-2 text-sm text-ink-soft">
                  <dt className="inline">Tư gia: </dt>
                  <dd className="inline">{f.address}</dd>
                </div>
              )}
            </dl>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
