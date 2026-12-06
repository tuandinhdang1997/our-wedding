import { wedding, type WeddingEvent } from '../config/wedding';
import { downloadIcs, googleCalendarUrl, vnDate } from '../lib/dates';
import { useNow } from '../lib/hooks';
import { Photo } from './Photo';
import { Divider, Fill, Reveal, SectionHeading } from './ui';

function EventCard({ ev, delay }: { ev: WeddingEvent; delay: number }) {
  const when = vnDate(ev.start);
  const now = useNow(60_000, when !== null);
  // Lễ đã kết thúc: vẫn hiện như một kỷ niệm, kèm nhãn "Đã diễn ra", bỏ các nút chỉ đường / lưu lịch.
  const past = when !== null && new Date(ev.start).getTime() + ev.durationHours * 3_600_000 < now;
  return (
    <Reveal delay={delay} className="h-full">
      <article className="relative flex h-full flex-col items-center border border-champagne bg-ivory px-6 py-10 text-center">
        <span aria-hidden className="pointer-events-none absolute inset-1.5 border border-champagne/50" />
        <h3 className="eyebrow text-[12px] text-gold-deep">{ev.title}</h3>
        <p className="mt-1 font-serif text-ink-soft italic">{ev.host}</p>
        {past && <p className="eyebrow mt-3 border border-gold/50 px-3 text-[10px] text-gold-deep">Đã diễn ra</p>}

        <p className="mt-6 font-serif text-[3.2rem] leading-none font-light lining-nums tabular-nums">{when ? when.time : '--:--'}</p>
        <p className="mt-3 text-[15px] font-normal">
          {when ? `${when.weekday}, ngày ${when.dd}.${when.mm}.${when.yyyy}` : <Fill label="ngày giờ" />}
        </p>
        {when && <p className="mt-1 font-serif text-[17px] text-ink-soft italic">({when.lunar})</p>}

        <Divider className="my-7" />

        <p className="font-serif text-2xl leading-snug font-medium">
          <Fill v={ev.venue} label="nơi tổ chức" />
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          <Fill v={ev.address} label="địa chỉ" />
        </p>

        <div className={`mt-auto flex flex-wrap justify-center gap-2 pt-8 ${past ? 'hidden' : ''}`}>
          {ev.mapUrl ? (
            <a className="btn btn-outline" href={ev.mapUrl} target="_blank" rel="noopener noreferrer">
              Chỉ đường
            </a>
          ) : (
            <span className="btn btn-outline" aria-disabled="true" title="Chưa có link bản đồ">
              Chỉ đường
            </span>
          )}
          {when ? (
            <details
              className="group relative"
              ref={(el) => {
                if (!el) return;
                // Đóng menu khi bấm ra ngoài
                const close = (e: MouseEvent) => !el.contains(e.target as Node) && el.removeAttribute('open');
                document.addEventListener('click', close);
                return () => document.removeEventListener('click', close);
              }}
            >
              <summary className="btn btn-outline list-none [&::-webkit-details-marker]:hidden">Lưu vào lịch</summary>
              <div className="absolute top-full left-1/2 z-10 mt-2 w-56 -translate-x-1/2 border border-champagne bg-ivory p-1.5 text-left shadow-lg">
                <a
                  className="block px-3 py-2.5 text-sm hover:bg-cream"
                  href={googleCalendarUrl(ev, wedding.couple.short)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google Calendar
                </a>
                <button className="block w-full px-3 py-2.5 text-left text-sm hover:bg-cream" onClick={() => downloadIcs(ev, wedding.couple.short)}>
                  Apple / Outlook (.ics)
                </button>
              </div>
            </details>
          ) : (
            <span className="btn btn-outline" aria-disabled="true">
              Lưu vào lịch
            </span>
          )}
        </div>
      </article>
    </Reveal>
  );
}

export function Events() {
  return (
    <section id="su-kien" className="bg-ivory py-24 md:py-32">
      <SectionHeading eyebrow="Sự kiện cưới" title="Trân trọng kính mời">
        Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.
      </SectionHeading>

      <div className="mx-auto mt-14 grid max-w-md grid-cols-2 gap-4 px-6">
        <Reveal>
          <Photo k="HIE03871" sizes="(min-width: 768px) 210px, 45vw" className="aspect-[3/4] w-full" position="50% 45%" />
        </Reveal>
        <Reveal delay={0.12} className="mt-12">
          <Photo k="HIE03970" sizes="(min-width: 768px) 210px, 45vw" className="aspect-[3/4] w-full" position="50% 55%" />
        </Reveal>
      </div>

      <div className="mx-auto mt-16 grid max-w-6xl gap-6 px-6 md:grid-cols-[repeat(auto-fit,minmax(17rem,1fr))]">
        {wedding.events.map((ev, i) => (
          <EventCard key={ev.id} ev={ev} delay={i * 0.12} />
        ))}
      </div>
    </section>
  );
}
