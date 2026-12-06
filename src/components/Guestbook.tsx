import { useReducedMotion } from 'framer-motion';
import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import { connected, loadWishes, send, type Wish } from '../lib/api';
import { Reveal, SectionHeading } from './ui';

function WishCard({ w }: { w: Wish }) {
  return (
    <figure className="flex w-[min(78vw,320px)] shrink-0 flex-col border border-champagne bg-ivory p-7 text-left">
      <span aria-hidden className="font-serif text-5xl leading-none text-gold">“</span>
      <blockquote className="mt-1 line-clamp-6 font-serif text-[1.2rem] leading-relaxed text-ink">{w.message}</blockquote>
      <figcaption className="eyebrow mt-auto pt-5 text-[10px] text-gold-deep">— {w.name}</figcaption>
    </figure>
  );
}

export function Guestbook() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const reduce = useReducedMotion();

  useEffect(() => {
    loadWishes()
      .then(setWishes)
      .catch(() => setWishes([]));
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get('website')) return setStatus('done');
    setStatus('sending');
    try {
      await send({ type: 'wish', name: String(fd.get('name') ?? '').trim(), message: String(fd.get('message') ?? '').trim() });
      form.reset();
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  const scrolling = wishes.length >= 3 && !reduce;

  return (
    <section id="loi-chuc" className="bg-cream py-24 md:py-32">
      <SectionHeading eyebrow="Sổ lưu bút" title="Gửi lời chúc phúc">
        Mỗi lời chúc là một món quà — cảm ơn bạn đã gửi gắm yêu thương đến chúng mình.
      </SectionHeading>

      {wishes.length > 0 ? (
        <div className={`group mt-14 ${scrolling ? 'fade-x overflow-hidden' : 'overflow-x-auto'}`}>
          <div
            className={`flex gap-5 px-6 ${scrolling ? 'w-max animate-marquee group-hover:[animation-play-state:paused]' : 'mx-auto w-max'}`}
            style={scrolling ? ({ '--marquee-duration': `${wishes.length * 9}s` } as CSSProperties) : undefined}
          >
            {(scrolling ? [...wishes, ...wishes] : wishes).map((w, i) => (
              <WishCard key={i} w={w} />
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-12 px-6 text-center font-serif text-xl text-ink-soft italic">Hãy là người đầu tiên gửi lời chúc đến Tuấn &amp; Linh.</p>
      )}

      <Reveal className="mx-auto mt-14 max-w-xl px-6">
        {status === 'done' ? (
          <p className="border border-champagne bg-ivory p-6 text-center text-ink-soft" role="status">
            Cảm ơn bạn! Lời chúc sẽ hiện trên sổ lưu bút sau khi cô dâu chú rể đọc và duyệt.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-6">
            <label className="block">
              <span className="eyebrow text-[10px] text-ink-soft">Tên của bạn *</span>
              <input name="name" required maxLength={60} className="field" />
            </label>
            <label className="block">
              <span className="eyebrow text-[10px] text-ink-soft">Lời chúc *</span>
              <textarea name="message" required rows={3} maxLength={300} className="field resize-none" />
            </label>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <button type="submit" className="btn btn-solid w-full sm:w-auto" disabled={!connected || status === 'sending'}>
                {status === 'sending' ? 'Đang gửi…' : 'Gửi lời chúc'}
              </button>
              {!connected && (
                <p className="text-xs text-ink-soft">
                  {import.meta.env.DEV ? 'Chưa kết nối Google Sheet — xem README, mục 3.' : 'Sổ lưu bút sẽ sớm được mở.'}
                </p>
              )}
              {status === 'error' && (
                <p className="text-sm text-[#9a3b2e]" role="alert">
                  Chưa gửi được, bạn thử lại giúp mình nhé.
                </p>
              )}
            </div>
          </form>
        )}
      </Reveal>
    </section>
  );
}
