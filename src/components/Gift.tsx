import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { hasGifts, wedding, type GiftAccount } from '../config/wedding';
import { Fill, Reveal, SectionHeading, ease } from './ui';

function qrUrl(g: GiftAccount) {
  if (g.qrImage) return g.qrImage;
  if (g.vietqrBankId && g.accountNumber) {
    const q = g.accountName ? `?accountName=${encodeURIComponent(g.accountName)}` : '';
    return `https://img.vietqr.io/image/${encodeURIComponent(g.vietqrBankId)}-${encodeURIComponent(g.accountNumber)}-qr_only.png${q}`;
  }
  return '';
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Trình duyệt trong Zalo/Messenger đôi khi chặn clipboard API
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

function GiftCard({ g }: { g: GiftAccount }) {
  const [copied, setCopied] = useState(false);
  const qr = qrUrl(g);
  return (
    <div className="relative flex flex-col items-center border border-champagne bg-ivory px-6 py-9 text-center">
      <span aria-hidden className="pointer-events-none absolute inset-1.5 border border-champagne/50" />
      <p className="eyebrow text-gold-deep">{g.label}</p>
      <div className="mt-6 grid size-48 place-items-center border border-champagne/70 bg-white p-2">
        {qr ? (
          <img src={qr} alt={`Mã QR chuyển khoản — ${g.label}`} className="size-full object-contain" loading="lazy" />
        ) : (
          <span className="px-4">
            <Fill label="mã QR" />
          </span>
        )}
      </div>
      <dl className="mt-6 space-y-1">
        <dt className="sr-only">Ngân hàng</dt>
        <dd className="text-sm text-ink-soft">
          <Fill v={g.bankName} label="ngân hàng" />
        </dd>
        <dt className="sr-only">Chủ tài khoản</dt>
        <dd className="font-serif text-xl font-medium uppercase">
          <Fill v={g.accountName} label="chủ tài khoản" />
        </dd>
        <dt className="sr-only">Số tài khoản</dt>
        <dd className="font-serif text-2xl tracking-[0.12em] lining-nums tabular-nums">
          <Fill v={g.accountNumber} label="số tài khoản" />
        </dd>
      </dl>
      <button
        className="btn btn-outline mt-5"
        disabled={!g.accountNumber}
        onClick={async () => {
          await copy(g.accountNumber);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        <span aria-live="polite">{copied ? 'Đã sao chép ✓' : 'Sao chép số tài khoản'}</span>
      </button>
    </div>
  );
}

export function Gift() {
  const [open, setOpen] = useState(false);
  if (!hasGifts()) return null; // chưa có tài khoản nào thì ẩn cả phần này
  return (
    <section id="mung-cuoi" className="bg-ivory py-24 md:py-32">
      <SectionHeading eyebrow="Hộp mừng cưới" title="Gửi trao yêu thương">
        Sự hiện diện của quý khách đã là món quà quý giá nhất với chúng mình. Nếu không thể đến chung vui, quý khách có thể gửi lời chúc
        phúc qua đây.
      </SectionHeading>

      <Reveal className="mt-10 text-center">
        <button className="btn btn-outline" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="hop-mung">
          {open ? 'Thu gọn' : 'Mở hộp mừng cưới'}
        </button>
      </Reveal>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="hop-mung"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.7, ease }}
            className="overflow-hidden"
          >
            <div className="mx-auto grid max-w-3xl gap-6 px-6 pt-12 sm:grid-cols-2">
              {wedding.gifts.map((g) => (
                <GiftCard key={g.label} g={g} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
