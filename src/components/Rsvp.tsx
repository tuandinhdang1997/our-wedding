import { AnimatePresence, motion } from 'framer-motion';
import { useState, type FormEvent } from 'react';
import { wedding } from '../config/wedding';
import { connected, send } from '../lib/api';
import { Photo } from './Photo';
import { ArchFrame, Divider, Reveal, ease } from './ui';

type Status = 'idle' | 'sending' | 'done' | 'error';

function Choice({ name, options, value, onChange }: { name: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label
          key={o}
          className={`cursor-pointer border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
            value === o ? 'border-espresso bg-espresso text-ivory-dark' : 'border-champagne hover:border-gold'
          }`}
        >
          <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
          {o}
        </label>
      ))}
    </div>
  );
}

export function Rsvp() {
  const [status, setStatus] = useState<Status>('idle');
  const [attending, setAttending] = useState('Có, tôi sẽ đến');
  const [side, setSide] = useState('Nhà Trai');

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get('website')) {
      setStatus('done'); // bẫy spam: người thật không nhìn thấy ô này
      return;
    }
    setStatus('sending');
    try {
      await send({
        type: 'rsvp',
        name: String(fd.get('name') ?? '').trim(),
        phone: String(fd.get('phone') ?? '').trim(),
        attending,
        guests: Number(fd.get('guests') ?? 1),
        side,
        message: String(fd.get('message') ?? '').trim(),
      });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="xac-nhan" className="bg-ivory py-24 md:py-32">
      <div className="mx-auto grid max-w-5xl items-center gap-14 px-6 md:grid-cols-[minmax(0,340px)_1fr] md:gap-20">
        <Reveal className="mx-auto hidden w-full md:block">
          <ArchFrame className="aspect-[3/4.4] w-full">
            <Photo k="HAN09707" sizes="340px" className="h-full w-full" position="50% 18%" />
          </ArchFrame>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="eyebrow text-center text-gold-deep md:text-left">Xác nhận tham dự</p>
          <h2 className="mt-3 text-center font-serif text-[2.5rem] leading-tight font-medium md:text-left md:text-5xl">Bạn sẽ đến chứ?</h2>
          <Divider className="mt-6 md:justify-start" />
          <p className="mt-6 text-center text-ink-soft md:text-left">
            Để việc đón tiếp được chu đáo, mong quý khách dành chút thời gian xác nhận
            {wedding.rsvp.deadline ? <> trước ngày {wedding.rsvp.deadline}</> : null}.
          </p>

          <AnimatePresence mode="wait">
            {status === 'done' ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease }}
                className="mt-10 border border-champagne p-8 text-center"
                role="status"
              >
                <p className="font-script text-5xl text-gold-deep">Cảm ơn bạn</p>
                <p className="mt-3 text-ink-soft">Tuấn &amp; Linh đã nhận được phản hồi của bạn. Hẹn gặp bạn trong ngày vui!</p>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0 }} onSubmit={onSubmit} className="mt-10 space-y-7">
                <div className="grid gap-7 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow text-[10px] text-ink-soft">Họ và tên *</span>
                    <input name="name" required maxLength={80} autoComplete="name" className="field" placeholder="Nguyễn Văn A" />
                  </label>
                  <label className="block">
                    <span className="eyebrow text-[10px] text-ink-soft">Số điện thoại</span>
                    <input name="phone" type="tel" maxLength={20} autoComplete="tel" inputMode="tel" className="field" placeholder="Không bắt buộc" />
                  </label>
                </div>

                <fieldset>
                  <legend className="eyebrow mb-3 text-[10px] text-ink-soft">Bạn sẽ tham dự?</legend>
                  <Choice name="attending" options={['Có, tôi sẽ đến', 'Rất tiếc, không thể', 'Chưa chắc chắn']} value={attending} onChange={setAttending} />
                </fieldset>

                <div className="grid gap-7 sm:grid-cols-2">
                  <fieldset>
                    <legend className="eyebrow mb-3 text-[10px] text-ink-soft">Bạn là khách của</legend>
                    <Choice name="side" options={['Nhà Trai', 'Nhà Gái']} value={side} onChange={setSide} />
                  </fieldset>
                  <label className="block">
                    <span className="eyebrow text-[10px] text-ink-soft">Số người tham dự</span>
                    <select name="guests" className="field" defaultValue="1" disabled={attending === 'Rất tiếc, không thể'}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} người
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="eyebrow text-[10px] text-ink-soft">Lời nhắn gửi cô dâu chú rể</span>
                  <textarea name="message" rows={3} maxLength={500} className="field resize-none" placeholder="Viết đôi lời chúc phúc…" />
                </label>

                {/* Bẫy spam — ẩn với người dùng thật */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

                <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row">
                  <button type="submit" className="btn btn-solid w-full sm:w-auto" disabled={!connected || status === 'sending'}>
                    {status === 'sending' ? 'Đang gửi…' : 'Gửi xác nhận'}
                  </button>
                  {!connected && (
                    <p className="text-xs text-ink-soft">
                      {import.meta.env.DEV ? 'Form chưa kết nối Google Sheet — xem README, mục 3.' : 'Tính năng xác nhận sẽ sớm được mở.'}
                    </p>
                  )}
                  {status === 'error' && (
                    <p className="text-sm text-[#9a3b2e]" role="alert">
                      Chưa gửi được, bạn thử lại giúp mình nhé.
                    </p>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
