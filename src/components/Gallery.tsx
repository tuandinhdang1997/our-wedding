import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { useMediaQuery } from '../lib/hooks';
import { chapterPhotos, type Chapter as ChapterId, type Photo as PhotoData } from '../lib/photos';
import { Lightbox } from './Lightbox';
import { Photo } from './Photo';
import { Divider, Reveal } from './ui';

/**
 * Bố cục kiểu tạp chí cho ảnh dọc 2:3.
 *  • Điện thoại (2 cột): cứ 3 ảnh thì 1 ảnh lớn tràn ngang + 1 cặp ảnh nhỏ.
 *  • Màn hình lớn (4 cột): cứ 8 ảnh thì 1 ảnh lớn chiếm 2×2, đổi bên trái/phải xen kẽ.
 *  Khối cuối chưa đủ ảnh thì xếp toàn ảnh nhỏ để không bị hở lỗ.
 */
function layout(i: number, n: number) {
  const mBig = i % 3 === 0 && Math.floor(i / 3) * 3 + 3 <= n;
  const dBlock = Math.floor(i / 8);
  const dBig = i % 8 === 0 && dBlock * 8 + 8 <= n;
  return { mBig, dBig, right: dBlock % 2 === 1 };
}

function tileClass(i: number, n: number) {
  const { mBig, dBig, right } = layout(i, n);
  return [
    mBig ? 'col-span-2' : 'col-span-1',
    'aspect-[2/3]',
    dBig ? `md:col-span-2 md:row-span-2 md:aspect-auto ${right ? 'md:col-start-3' : 'md:col-start-1'}` : 'md:col-span-1 md:row-span-1 md:col-start-auto md:aspect-[2/3]',
  ].join(' ');
}

function tileSizes(i: number, n: number) {
  const { mBig, dBig } = layout(i, n);
  return `(min-width: 768px) ${dBig ? '50vw' : '25vw'}, ${mBig ? '100vw' : '50vw'}`;
}

type ChapterProps = {
  id: ChapterId;
  numeral: string;
  title: string;
  note: string;
  dark?: boolean;
  onOpen: (list: PhotoData[], i: number, title: string) => void;
};

function Chapter({ id, numeral, title, note, dark = false, onOpen }: ChapterProps) {
  const list = chapterPhotos(id);
  const desktop = useMediaQuery('(min-width: 768px)');
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, desktop ? 16 : 9);
  const label = `Chương ${numeral} — ${title}`;

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6">
      <Reveal className="px-2 text-center">
        <p className={`eyebrow ${dark ? 'text-gold-light' : 'text-gold-deep'}`}>Chương {numeral}</p>
        <h3 className="mt-2 font-serif text-[2.6rem] leading-tight font-medium md:text-6xl">{title}</h3>
        <p className={`mx-auto mt-3 max-w-md ${dark ? 'text-ivory-dark/70' : 'text-ink-soft'}`}>{note}</p>
        <Divider className="mt-6" />
      </Reveal>

      <ul className="mt-12 grid grid-flow-row-dense grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {shown.map((p, i) => (
          <li key={p.id} className={tileClass(i, shown.length)}>
            <button
              onClick={() => onOpen(list, i, label)}
              className="group block h-full w-full overflow-hidden"
              aria-label={`Xem lớn: ${p.alt}`}
            >
              <Photo
                p={p}
                sizes={tileSizes(i, shown.length)}
                className="h-full w-full"
                imgClassName="transition-transform duration-[1.4s] ease-out group-hover:scale-[1.04]"
                position="50% 30%"
              />
            </button>
          </li>
        ))}
      </ul>

      {!all && list.length > shown.length && (
        <div className="mt-10 text-center">
          <button onClick={() => setAll(true)} className={`btn btn-outline ${dark ? 'hover:text-gold-light' : ''}`}>
            Xem trọn chương · {list.length} ảnh
          </button>
        </div>
      )}
    </div>
  );
}

export function Gallery() {
  const [box, setBox] = useState<{ list: PhotoData[]; i: number; title: string } | null>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  // Nền chuyển từ ngà sang nâu espresso khi cuộn vào Chương II — như ngày chuyển sang chiều tà.
  const { scrollYProgress } = useScroll({ target: darkRef, offset: ['start 0.95', 'start 0.35'] });
  const bg = useTransform(scrollYProgress, [0, 1], ['#faf6f0', '#1c1511']);
  const fg = useTransform(scrollYProgress, [0, 1], ['#2e2621', '#f3ebdd']);

  const open = (list: PhotoData[], i: number, title: string) => setBox({ list, i, title });

  return (
    <section id="album" aria-label="Album ảnh cưới">
      <div className="bg-ivory pt-24 pb-28 md:pt-32">
        <Reveal className="mb-16 px-6 text-center">
          <p className="eyebrow text-gold-deep">Album ảnh cưới</p>
          <p className="mt-3 font-serif text-[1.35rem] text-ink-soft italic">68 khoảnh khắc, hai chương ánh sáng</p>
        </Reveal>
        <Chapter id="rose" numeral="I" title="Hoa & Nắng" note="Một khu vườn nhỏ giữa nắng sớm — dịu dàng như ngày đầu." onOpen={open} />
      </div>

      <motion.div ref={darkRef} style={{ backgroundColor: bg, color: fg }} className="relative pt-24 pb-28 md:pt-32">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ivory to-transparent" />
        <Chapter
          id="amory"
          numeral="II"
          title="Vòm Cổ & Ánh Nến"
          note="Nắng chiều qua khung cửa vòm — trang nghiêm như một lời thề."
          dark
          onOpen={open}
        />
      </motion.div>
      <div aria-hidden className="h-28 bg-gradient-to-b from-espresso to-ivory" />

      <AnimatePresence>
        {box && <Lightbox list={box.list} index={box.i} title={box.title} onIndex={(i) => setBox({ ...box, i })} onClose={() => setBox(null)} />}
      </AnimatePresence>
    </section>
  );
}

