import { useEffect, useMemo, useState } from 'react';
import { red } from '../config/do';
import { hasGifts, mainEvent, wedding } from '../config/wedding';
import { vnDate } from '../lib/dates';
import { useMusic } from '../lib/music';
import { Album } from '../vow/Album';
import { GiftBox } from '../vow/GiftBox';
import { readGuest } from '../vow/guest';
import { LinkMaker } from '../vow/LinkMaker';
import { MusicButton } from '../vow/parts';
import { Img, Missing, useReveal } from '../vow/ui';
import { Art, Count, Form, Petals, Slider, Wishes, artUrl, at, k } from './parts';

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const wait = (s: number) => ({ transitionDelay: `${s}s` });
/** Vị trí 9 ảnh nhỏ: x, y, bề rộng, góc nghiêng (khung rộng 420). */
const AROUND = [
  [12, 34, 92, -8],
  [113, 8, 96, 4],
  [217, 26, 92, -5],
  [317, 4, 92, 8],
  [322, 152, 86, 10],
  [16, 580, 90, -9],
  [112, 664, 96, 5],
  [216, 682, 92, -6],
  [316, 656, 92, 7],
];
const nb = (t: string) => t.replace(/(hội|tiệc) (nghị|cưới)/gi, '$1 $2');

export function App() {
  const guest = useMemo(readGuest, []);
  const music = useMusic();
  const [view, setView] = useState<null | 'album' | 'gift'>(null);
  // Công cụ tạo link cho từng khách: mở <địa chỉ trang>#tao-link
  const [maker, setMaker] = useState(() => location.hash === '#tao-link');
  const ref = useReveal(!maker);

  useEffect(() => {
    const pop = () => setView(null); // nút Back của điện thoại chỉ đóng lớp phủ
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);
  useEffect(() => {
    // Trình duyệt chỉ cho phát nhạc sau cú bấm đầu tiên của khách
    const first = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.mus')) music.begin();
      removeEventListener('click', first, true);
    };
    addEventListener('click', first, true);
    return () => removeEventListener('click', first, true);
    // chỉ gắn một lần
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const show = (v: 'album' | 'gift') => {
    history.pushState({ v }, '');
    setView(v);
  };
  const hide = () => history.back();

  if (maker) {
    return (
      <LinkMaker
        onBack={() => {
          history.replaceState(null, '', location.pathname);
          setMaker(false);
        }}
      />
    );
  }

  const { groom, bride } = wedding.couple;
  const ev = mainEvent();
  const d = vnDate(ev.start);
  // Bảy ngày quanh ngày cưới, ngày cưới nằm giữa
  const week = d ? Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(+d.yyyy, +d.mm - 1, +d.dd + i - 3, 12))) : [];

  return (
    <div className="wrap rd" ref={ref} style={{ backgroundImage: artUrl('paper') }}>
      <main>
        {/* 1 — Phong bì mở ra */}
        <section className="sec do-open">
          <Art n="frame-top" className="do-frame" />
          <div className="do-st">
            <Art n="pearl-c" style={{ ...at(299, 103, 172), rotate: '35deg' }} />
            <Art n="pearl-c" style={{ ...at(-67, 331, 169), rotate: '35deg' }} />
            <Art n="env-back" style={at(41, 158, 344)} />
            <div className="e do-card rise" style={at(115, 127, 241, 353)}>
              <Art n="oval" style={{ inset: 0, width: '100%', height: '100%' }} />
              <p className="e" style={{ top: k(57), fontSize: k(10) }}>
                SAVE THE DATE
              </p>
              {d && (
                <p className="e or" style={{ top: k(73), fontSize: k(21) }}>
                  {d.dd}
                  <i />
                  {d.mm}
                  <i />
                  {d.yyyy}
                </p>
              )}
              <p className="e ec" style={{ top: k(110), left: k(-9), fontSize: k(22) }}>
                {groom.name}
              </p>
              <p className="e ec" style={{ top: k(157), left: k(-9), fontSize: k(22) }}>
                {bride.name}
              </p>
            </div>
            <Art n="lace-lily" className="rise r2" style={at(164, 337, 162)} />
            <Art n="flower-left" style={{ ...at(78, 143, 81), scale: '-1 1' }} />
            <div className="rise r3">
              <i className="e do-strip" style={at(63, 207, 87, 248)} />
              <Img k={red.strip[0]} sizes="200px" eager className="e" position="50% 25%" style={{ ...at(53, 212, 79, 101), rotate: '-11deg' }} />
              <Img k={red.strip[1]} sizes="200px" eager className="e" position="50% 25%" style={{ ...at(73, 315, 79, 101), rotate: '-11deg' }} />
            </div>
            <Art n="env-front" style={at(42, 337, 336)} />
            <Art n="seal" className="beat" style={at(186, 405, 57)} />
            <Art n="flower-right" style={at(299, 423, 127)} />
          </div>
          <div className="do-begin">
            <p className="bg a right do-bi">BEGINS IN...</p>
            {d && <Count start={ev.start} />}
          </div>
        </section>

        {/* 2 — Ảnh mở đầu, cánh hoa rơi */}
        <section className="sec do-hero">
          <Img k={red.hero.photo} sizes="(min-width: 900px) 420px, 100vw" className="fill" position="50% 70%" />
          <div className="fill do-hero-sh" />
          <Petals />
          <h1 className="do-hero-t">
            <span className="sr">
              {groom.name} và {bride.name}
            </span>
            <span className="bg a" aria-hidden="true">
              WE ARE
            </span>
            <span className="ec a" style={wait(0.25)} aria-hidden="true">
              Getting Married
            </span>
          </h1>
        </section>

        {/* 3 — Thiệp mời trong khung ren */}
        <section className="sec do-inv">
          <Art n="frame-top" className="do-frame" />
          <div className="do-inv-b">
            <div className="do-fam">
              {wedding.families.map((f, i) => (
                <div key={f.side} className={`a ${i ? 'left' : 'right'}`}>
                  <b>{f.side}</b>
                  <span>Ông. {f.father}</span>
                  <span>Bà. {f.mother}</span>
                </div>
              ))}
            </div>
            <p className="do-req a">
              Trân trọng kính mời {guest && <b>{guest}</b>} tới dự
              <br />
              {ev.title} của gia đình chúng tôi
            </p>
            <Art n="pearl-c" style={{ ...at(246, 77, 241), rotate: '35deg' }} />
            <Art n="pearl-c" style={{ ...at(-87, 498, 241), rotate: '1deg' }} />
            <Art n="oval" style={at(12, 211, 396, 580)} />
            <p className="e c ec a left" style={{ top: k(311), fontSize: k(30) }}>
              {groom.name}
            </p>
            <p className="e c ec a right" style={{ top: k(376), fontSize: k(30) }}>
              {bride.name}
            </p>
            {d ? (
              <>
                <p className="e c up a" style={{ top: k(465), fontSize: k(12) }}>
                  Được tổ chức vào lúc
                  <br />
                  {d.time}, {d.weekday}
                </p>
                <div className="do-date a">
                  <span>Tháng {d.mm}</span>
                  <b className="bg">{d.dd}</b>
                  <span>Năm {d.yyyy}</span>
                </div>
                <p className="e c a" style={{ top: k(557), fontSize: k(12), fontStyle: 'italic' }}>
                  ( {d.lunar} )
                </p>
              </>
            ) : (
              <p className="e c" style={{ top: k(500) }}>
                <Missing v="" label="ngày giờ lễ cưới" />
              </p>
            )}
            <div className="do-place a">
              <b>Tại {nb(ev.venue)}</b>
              <span>{ev.address.replace(' · ', ', ')}</span>
              {ev.mapUrl && (
                <a href={ev.mapUrl} target="_blank" rel="noreferrer" className="beat">
                  <Art n="pin" />
                  Chỉ đường
                </a>
              )}
            </div>
            <Art n="lily" style={at(197, 573, 231)} />
            <p className="e c ec a" style={{ top: k(819), fontSize: k(26.25) }}>
              Hân hạnh được đón tiếp!
            </p>
          </div>
        </section>

        {/* 4 — Where love begins */}
        <section className="sec do-where">
          <Img k={red.where.wide} wide={red.where.wide} always sizes="(min-width: 900px) 420px, 100vw" className="fill" />
          <div className="fill do-where-sh" />
          <h2>
            <span className="de a right">Where</span>
            <span className="bg a left">LOVE BEGINS</span>
          </h2>
        </section>

        {/* 5 — Timeline, trang phục */}
        <section className="sec do-time">
          <div className="do-time-b">
            <Art n="pearl-c" style={{ ...at(-116, -63, 190), rotate: '31deg' }} />
            <h2 className="e c ec a" style={{ top: k(39), fontSize: k(44.2) }}>
              Timeline
            </h2>
            <i className="do-line" />
            {red.timeline.map((t, i) => {
              const y = 165 + i * 92;
              const l = i % 2 === 0;
              return (
                <div key={t.label} className={`do-tl a ${l ? 'l' : 'r'}`} style={{ top: k(y), ...wait(i * 0.12) }}>
                  <Art n={t.icon} style={{ width: k(t.width) }} />
                  <Art n="pearl" className="do-dot" />
                  <p>
                    <b>{t.time || <Missing v="" label="giờ" />}</b>
                    {t.label}
                  </p>
                </div>
              );
            })}
            {red.dressCode.length > 0 && (
              <>
                <h2 className="e c ec a" style={{ top: k(547), fontSize: k(44.2) }}>
                  Dress code
                </h2>
                <div className="do-dots a">
                  {red.dressCode.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </div>
              </>
            )}
            <Art n="pearl-c" style={{ ...at(279, 552, 193), rotate: '29deg' }} />
          </div>
          <Img k={red.embrace} sizes="(min-width: 900px) 420px, 100vw" className="do-time-2" />
        </section>

        {/* 6 — Save the date, chuyện tình */}
        <section className="sec do-story">
          <Art n="frame-top" className="do-frame" />
          <div className="do-save">
            <Art n="pearl-b" className="a" style={at(300, 142, 217)} />
            <Art n="pearl-a" className="a" style={at(-324, 582, 450)} />
            {d && (
              <>
                <h2 className="e c bg a" style={{ top: k(88), fontSize: k(26) }}>
                  THÁNG {d.mm}
                </h2>
                <div className="do-week">
                  {week.map((w, i) => (
                    <span key={i} className={i === 3 ? 'on' : ''}>
                      {DAYS[w.getUTCDay()]}
                      <b>{w.getUTCDate()}</b>
                      {i === 3 && <Art n="heart-pin" className="beat" />}
                    </span>
                  ))}
                </div>
              </>
            )}
            <p className="e c ec a" style={{ top: k(208), fontSize: k(26.25) }}>
              Save the date
            </p>
            <Art n="env-closed" className="a spin-l" style={at(41, 407, 322)} />
            <div className="e a spin-r" style={at(77, 301, 330, 249)}>
              <Art n="stamp" style={{ inset: 0, width: '100%' }} />
              <Img k={red.stamp} wide={red.stamp} always sizes="(min-width: 900px) 280px, 80vw" className="e" style={{ ...at(29, 37, 269, 175), rotate: '-9deg' }} />
              <Art n="seal" style={at(127, 4, 47)} />
            </div>
            <Art n="flower-right" style={at(-15, 377, 114)} />
          </div>
          <div className="do-us">
            {red.around.map((key, i) => {
              const [x, y, w, r] = AROUND[i];
              return (
                <div key={key} className="e do-mini a" style={{ ...at(x, y, w, w * 1.27), rotate: `${r}deg`, ...wait((i % 4) * 0.1) }}>
                  <Img k={key} sizes="(min-width: 900px) 110px, 26vw" position="50% 35%" />
                </div>
              );
            })}
            <Art n="lily" style={{ ...at(206, 168, 118), transform: 'matrix(-0.883, 0.469, 0.469, 0.883, 0, 0)' }} />
            <div className="e a spin-r" style={at(11, 196, 235, 259)}>
              <Art n="pola-l" style={{ inset: 0, width: '100%' }} />
              <Img k={red.bride} sizes="(min-width: 900px) 180px, 45vw" className="e" position="50% 25%" style={{ ...at(34, 28, 165, 196), rotate: '-10deg' }} />
            </div>
            <div className="e a spin-l" style={at(162, 390, 235, 260)}>
              <Art n="pola-r" style={{ inset: 0, width: '100%' }} />
              <Img k={red.groom} sizes="(min-width: 900px) 180px, 45vw" className="e" position="50% 30%" style={{ ...at(35, 29, 167, 198), rotate: '9deg' }} />
            </div>
            <Art n="seal" style={at(199, 375, 64)} />
            <p className="e do-who a" style={at(229, 290, 180)}>
              <span className="ht">Cô dâu</span>
              <span className="bg">{bride.name}</span>
            </p>
            <p className="e do-who a" style={at(-7, 480, 180)}>
              <span className="ht">Chú rể</span>
              <span className="bg">{groom.name}</span>
            </p>
          </div>
        </section>

        {/* 7 — Album */}
        <section className="sec do-gal">
          <Slider keys={red.gallery} onOpen={() => show('album')} />
        </section>

        {/* 8 — Xác nhận */}
        <section className="sec do-rsvp">
          <Form guest={guest} gift={hasGifts() || import.meta.env.DEV ? () => show('gift') : undefined} />
        </section>

        <Wishes />

        {/* 9 — Phong bì cảm ơn */}
        <section className="sec do-end">
          <div className="do-end-b">
            <Art n="env2-back" style={at(-1, 26, 421)} />
            <div className="e a pull" style={at(29, 129, 366, 272)}>
              <Art n="card-photo" style={{ inset: 0, width: '100%' }} />
              <Img k={red.thanks} wide={red.thanks} always sizes="(min-width: 900px) 350px, 90vw" className="e do-bw" position="50% 80%" style={at(10, 6, 345, 248)} />
              <p className="e c ec" style={{ top: k(144), fontSize: k(27), color: '#fff' }}>
                Thank you!
              </p>
            </div>
            <Art n="lily" style={{ ...at(208, 107, 290), rotate: '-30deg' }} />
            <Art n="env2-front" style={at(-1, 253, 421)} />
            <Art n="seal" style={at(179, 346, 61)} />
          </div>
        </section>
        <p className="do-foot">
          {wedding.couple.short} wedding invitation
        </p>
      </main>

      <MusicButton />
      {view === 'album' && <Album onClose={hide} />}
      {view === 'gift' && <GiftBox onClose={hide} />}
    </div>
  );
}
