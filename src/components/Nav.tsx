import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { hasGifts } from '../config/wedding';
import { useLockScroll } from '../lib/hooks';
import { ease } from './ui';

const LINKS = [
  ['#cap-doi', 'Cặp đôi'],
  ['#chuyen-tinh', 'Chuyện tình'],
  ['#su-kien', 'Sự kiện'],
  ['#album', 'Album'],
  ['#xac-nhan', 'Xác nhận'],
  ['#loi-chuc', 'Lời chúc'],
  ['#mung-cuoi', 'Mừng cưới'],
].filter(([href]) => href !== '#mung-cuoi' || hasGifts());

export function Nav() {
  const [show, setShow] = useState(false);
  const [menu, setMenu] = useState(false);
  useLockScroll(menu);

  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.85);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: show ? 0 : -72, opacity: show ? 1 : 0 }}
        transition={{ duration: 0.6, ease }}
        inert={!show}
        className="fixed inset-x-0 top-0 z-40 border-b border-champagne/50 bg-ivory/85 backdrop-blur-md"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <a href="#top" className="font-serif text-lg tracking-[0.22em] text-ink" aria-label="Về đầu trang">
            T<span className="text-gold"> &amp; </span>L
          </a>
          <nav aria-label="Điều hướng" className="hidden items-center gap-7 md:flex">
            {LINKS.map(([href, label]) => (
              <a key={href} href={href} className="eyebrow text-[10px] text-ink-soft transition-colors hover:text-gold-deep">
                {label}
              </a>
            ))}
          </nav>
          <button className="eyebrow -mr-2 min-h-11 px-2 text-[10px] text-ink md:hidden" onClick={() => setMenu(true)} aria-expanded={menu}>
            Menu
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-ivory"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <button className="eyebrow absolute top-3 right-3 min-h-11 px-3 text-[10px]" onClick={() => setMenu(false)} autoFocus>
              Đóng
            </button>
            <nav className="flex flex-col items-center gap-5">
              {LINKS.map(([href, label], i) => (
                <motion.a
                  key={href}
                  href={href}
                  onClick={(e) => {
                    // Đóng menu (mở khoá cuộn) rồi mới cuộn tới mục.
                    e.preventDefault();
                    setMenu(false);
                    setTimeout(() => {
                      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
                      history.replaceState(null, '', href);
                    }, 60);
                  }}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease, delay: 0.05 * i }}
                  className="font-serif text-3xl text-ink"
                >
                  {label}
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
