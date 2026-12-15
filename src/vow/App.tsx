import { useEffect, useMemo, useState } from 'react';
import { vow } from '../config/vow';
import { hasGifts, mainEvent, wedding } from '../config/wedding';
import { vnDate } from '../lib/dates';
import { Album } from './Album';
import { Chibi } from './Chibi';
import { Cover } from './Cover';
import { Doves } from './Doves';
import { GiftBox } from './GiftBox';
import { DEFAULT_GUEST, readGuest } from './guest';
import { LinkMaker } from './LinkMaker';
import { Nav } from './Nav';
import { Calendar, Countdown, Envelope, GiftIcon, MusicButton, PinIcon, Reel } from './parts';
import { Rsvp } from './Rsvp';
import { Art, Img, Missing, artUrl, box, r, useReveal } from './ui';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Không để "Hội Nghị", "Tiệc cưới" bị ngắt ra hai dòng. */
const nb = (t: string) => t.replace(/(hội|tiệc) (nghị|cưới)/gi, '$1\u00a0$2');
const delay = (s: number) => ({ transitionDelay: `${s}s` });

/* Mỗi phần có một khối nội dung rộng 39 đơn vị (bản điện thoại). Trên máy tính, vow.css phóng to khối đó
   bằng biến --u và xếp cạnh các ảnh lớn. Class "dk" = chỉ hiện trên máy tính, "mb" = chỉ hiện trên điện thoại. */
export function App() {
  const guest = useMemo(readGuest, []);
  const [opened, setOpened] = useState(false);
  const [cover, setCover] = useState(true);
  const [view, setView] = useState<null | 'album' | 'gift'>(null);
  const [maker, setMaker] = useState(() => location.hash === '#tao-link');
  const ref = useReveal(opened);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    const pop = () => setView(null); // nút Back của điện thoại chỉ đóng lớp phủ, không thoát thiệp
    const hash = () => setMaker(location.hash === '#tao-link');
    addEventListener('popstate', pop);
    addEventListener('hashchange', hash);
    return () => {
      removeEventListener('popstate', pop);
      removeEventListener('hashchange', hash);
    };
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
  const g = vow.golden;

  return (
    <div className="wrap" ref={ref} style={{ backgroundImage: artUrl('paper') }}>
      {opened && <Nav />}
      <main inert={!opened}>
        {/* 1 — Mở đầu */}
        <section className={`sec hero ${opened ? 'lit' : ''}`}>
          <Img k={vow.hero.photo} wide={vow.hero.wide} position={vow.hero.position} sizes="100vw" eager className="fill kb" />
          <div className="fill grad" />
          <h1 className="sr">
            {groom.name} &amp; {bride.name}
          </h1>
          <div className="hero-t">
            <p className="c s1 w a hero-s">
              We<span className="apos">&#39;</span>re getting married
            </p>
            <p className="c pr w a hero-n n1" style={delay(0.35)} aria-hidden="true">
              {groom.name}
            </p>
            <p className="c s1 w a hero-amp" style={delay(0.7)} aria-hidden="true">
              &amp;
            </p>
            <p className="c pr w a hero-n n2" style={delay(0.55)} aria-hidden="true">
              {bride.name}
            </p>
            {d && (
              <p className="c or w a hero-d" style={delay(0.8)}>
                {d.dd}.{d.mm}.{d.yyyy}
              </p>
            )}
          </div>
        </section>

        {/* 2 — Thiệp mời */}
        <section className="sec invite" id="thiep-moi">
          <figure className="side dk a left">
            <Img k={vow.portraits.groom} sizes="30vw" position="50% 40%" />
            <figcaption>
              <span className="s1">The groom</span>
              <span className="cap">{groom.fullName}</span>
            </figcaption>
          </figure>
          <div className="card">
            <Art n="crown-top" className="a fade" style={box(0, 18, 390)} />
            <i className="e vl" style={{ left: r(11) }} />
            <i className="e vl" style={{ right: r(11) }} />
            <h2 className="e c s1 a" style={{ top: r(112), fontSize: r(47) }}>
              The Wedding Of
            </h2>
            <div className="fam a">
              {wedding.families.map((f, i) => (
                <div key={f.side} className={i ? 'l' : 'rt'}>
                  <b>{f.side}</b>
                  <span>Ông {f.father}</span>
                  <span>Bà {f.mother}</span>
                </div>
              ))}
            </div>
            <Art n="seal" className="a pulse" style={box(170, 198, 50)} />
            <p className="e c pr a left name" style={{ top: r(300) }}>
              {groom.name}
            </p>
            <p className="e c pr a right name" style={{ top: r(354), ...delay(0.12) }}>
              {bride.name}
            </p>
            <div className="when a">
              <p className="cap">Được tổ chức vào lúc</p>
              {d ? (
                <>
                  <p className="when-t">
                    <span>{d.time.replace(':', 'h')}</span> - {d.weekday}
                  </p>
                  <div className="when-d">
                    <span>Tháng {d.mm}</span>
                    <b className="pr">{d.dd}</b>
                    <span>Năm {d.yyyy}</span>
                  </div>
                  <p className="when-l">( {d.lunar} )</p>
                </>
              ) : (
                <p>
                  <Missing v="" label="ngày giờ lễ cưới" />
                </p>
              )}
              <p className="when-v">Tại {nb(ev.venue)}</p>
              {ev.address.split(' · ').map((l) => (
                <p key={l} className="when-a">
                  {l}
                </p>
              ))}
            </div>
            {ev.mapUrl && (
              <a className="dir a" href={ev.mapUrl} target="_blank" rel="noreferrer">
                <PinIcon />
                Chỉ đường
              </a>
            )}
            <Art n="crown-bottom" className="a fade" style={{ left: 0, bottom: r(14), width: '100%' }} />
          </div>
          <figure className="side dk a right">
            <Img k={vow.portraits.bride} sizes="30vw" position="50% 40%" />
            <figcaption>
              <span className="s1">The bride</span>
              <span className="cap">{bride.fullName}</span>
            </figcaption>
          </figure>
        </section>

        {/* 3 — Phong bì */}
        <section className="sec where">
          <Img k={vow.where.background} wide={vow.where.background} sizes="(min-width: 900px) 100vw, 600px" className="fill where-im" />
          <div className="fill where-sh" />
          <Envelope />
          <h2 className="where-t">
            <span className="s1 w a left">Where</span> <span className="pr w a right">Love begins</span>
          </h2>
        </section>

        {/* 4 — Đếm ngược */}
        <section className="sec special">
          <div className="fill curtain mb" style={{ backgroundImage: artUrl('curtain') }} />
          <div className="fill curtain dk" style={{ backgroundImage: artUrl('curtain-wide') }} />
          <div className="sp-h">
            <Art n="crown-faint" className="top-orn" />
            <h2 className="e c s1 a" style={{ top: r(80), fontSize: r(44.5) }}>
              Our Special Day
            </h2>
            <p className="e c pr a" style={{ top: r(146), fontSize: r(19.5), textTransform: 'uppercase' }}>
              Begins in
            </p>
            {d && <Countdown start={ev.start} />}
          </div>
          <div className="sp-o a zoom">
            <div className="oval-hole">
              <Img k={vow.special.photo} position={vow.special.position} sizes="(min-width: 900px) 30vw, 240px" />
            </div>
            <Art n="oval" />
          </div>
          <div className="inv2 a">
            <p className="cap">Trân trọng kính mời</p>
            <p className="s2">{guest ?? DEFAULT_GUEST}</p>
            <p className="cap">
              Tới dự {ev.title} và buổi tiệc chung vui
              <br />
              cùng gia đình chúng tôi
            </p>
          </div>
        </section>

        {/* 5 — Tờ lịch */}
        {d && (
          <section className="sec month">
            <Img k={vow.calendar.photo} wide={vow.calendar.photo} sizes="100vw" className="fill" />
            <div className="fill month-sh" />
            <div className="month-b">
              <h2 className="e c s1 w a" style={{ top: r(34), fontSize: r(47) }}>
                {MONTHS[Number(d.mm) - 1]}
              </h2>
              <Calendar y={Number(d.yyyy)} m={Number(d.mm)} d={Number(d.dd)} />
            </div>
          </section>
        )}

        {/* 6 — Các lễ và trang phục */}
        <section className="sec time" id="cac-le">
          <div className="tl-b">
            <Art n="crown-faint" className="top-orn" />
            <h2 className="tl-h a">
              <span className="cg">Wedding</span> <span className="s1">Timeline</span>
            </h2>
          </div>
          <div className="tl">
            <Art n="lace-tall" className="a fade mb stretch" />
            <Art n="lace-long" className="a fade dk stretch" />
            <Art n="seal" className="a pulse tl-seal" />
            <ol className="a">
              {wedding.events.map((e) => {
                const t = vnDate(e.start);
                const past = t && new Date(e.start).getTime() + e.durationHours * 36e5 < Date.now();
                return (
                  <li key={e.id}>
                    <b>{t ? `${t.time} · ${t.dd}.${t.mm}.${t.yyyy}` : <Missing v="" label={`ngày ${e.title}`} />}</b>
                    <span>{e.title}</span>
                    <small>{past ? 'Đã diễn ra' : nb(e.venue)}</small>
                  </li>
                );
              })}
            </ol>
          </div>
          {vow.dressCode.colors.length > 0 && (
            <div className="dress">
              <Art n="dahlia" className="a dress-f" />
              <div className="dress-t">
                <h2 className="s2 a">Dress code / trang phục</h2>
                <p className="cg a">{vow.dressCode.name}</p>
              </div>
              <div className="dots a">
                <Art n="lace-wide" className="stretch" />
                <div>
                  {vow.dressCode.colors.map((c, i) => (
                    <i key={c} style={{ background: c, ...delay(0.3 + i * 0.09) }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 7 — From then to forever */}
        <section className="sec story" id="chuyen-tinh">
          <div className="then">
            <h2 className="s2 a left th">From then</h2>
            <Img k={vow.story.photos[0]} sizes="(min-width: 900px) 40vw, 62vw" className="ph a left t0" position="50% 60%" />
            <Img k={vow.story.photos[1]} sizes="(min-width: 900px) 28vw, 37vw" className="ph a right t1" position="50% 40%" />
            <Img k={vow.story.photos[2]} sizes="(min-width: 900px) 28vw, 37vw" className="ph a right t2" position="50% 22%" style={delay(0.12)} />
            <p className="a right tf">
              To <br className="mb" />
              forever
            </p>
          </div>
          <div className="para a">
            {vow.story.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <Art n="crown-faint" className="low-orn" />
        </section>

        {/* 8 — Golden hour */}
        <section className="sec gold" id="album">
          <div className="gold-h">
            <h2 className="a">
              <span className="cg">Golden hour</span> <span className="s1">of love</span>
            </h2>
            <p className="gold-p a">{g.text}</p>
          </div>
          <div className="mos">
            <Img k={g.wide.mobile} wide={g.wide.desktop} sizes="(min-width: 900px) 75vw, 100vw" className="a m-wide" position="50% 68%" />
            <Img k={g.left} sizes="(min-width: 900px) 25vw, 60vw" className="a left m-left" />
            <Img k={g.rightTop} sizes="(min-width: 900px) 25vw, 40vw" className="a right m-r1" position="50% 20%" />
            <Img k={g.rightBottom} sizes="(min-width: 900px) 25vw, 40vw" className="a right m-r2" />
            <Img k={g.tall} wide={g.tall} sizes="(min-width: 900px) 75vw, 100vw" className="a m-tall" />
            <Img k={g.pair[0]} sizes="(min-width: 900px) 25vw, 50vw" className="a left m-p1" position="50% 20%" />
            <Img k={g.pair[1]} sizes="(min-width: 900px) 25vw, 50vw" className="a right m-p2" position="50% 60%" />
          </div>
        </section>

        {/* 9 — In full bloom */}
        <section className="sec bloom">
          <div className="hd-b">
            <Art n="crown-faint" className="top-orn" />
            <h2 className="hd a">
              <span className="s1">{vow.bloom.title}</span>
              <span className="cg">{vow.bloom.sub}</span>
            </h2>
          </div>
          <div className="mos">
            <Img k={vow.bloom.wide} wide={vow.bloom.wide} sizes="(min-width: 900px) 50vw, 100vw" className="a ph m-wide" position="50% 72%" />
            <Img k={vow.bloom.pair[0]} sizes="(min-width: 900px) 25vw, 50vw" className="a left ph m-p1" position="50% 55%" />
            <Img k={vow.bloom.pair[1]} sizes="(min-width: 900px) 25vw, 50vw" className="a right ph m-p2" position="50% 55%" />
            <Img k={vow.bloom.single} sizes="(min-width: 900px) 25vw, 60vw" className="a ph m-one" position="50% 62%" />
            <Img k={vow.bloom.extra} sizes="25vw" className="a ph m-ex dk" position="50% 62%" />
            <Img k={vow.bloom.extraWide} wide={vow.bloom.extraWide} sizes="50vw" className="a right ph m-ex2 dk" />
          </div>
        </section>

        {/* 10 — Our moments */}
        <section className="sec moments">
          <h2 className="hd a">
            <span className="s1">Our moments</span>
            <span className="cg">Những khoảnh khắc của chúng mình</span>
          </h2>
          {vow.reels.map((k, i) => (
            <Reel key={i} keys={k} rev={i === 1} speed={70 + i * 8} />
          ))}
          <button type="button" className="more a" onClick={() => show('album')}>
            Xem cả album →
          </button>
        </section>

        {/* 11 — Xác nhận */}
        <section className="sec rs" id="xac-nhan">
          <Img k={vow.rsvp.photo} sizes="50vw" className="rs-im dk" position="50% 30%" />
          <div className="rs-b">
            <Art n="crown-faint" className="top-orn" />
            <Rsvp guest={guest} />
            {(hasGifts() || import.meta.env.DEV) && (
              <button type="button" className="btn-line a" onClick={() => show('gift')}>
                <GiftIcon />
                Gửi quà mừng cưới
              </button>
            )}
          </div>
        </section>

        {/* 12 — Cảm ơn */}
        <section className="sec thanks">
          <Img k={vow.thanks.photo} wide={vow.thanks.photo} sizes="100vw" className="fill" position={vow.thanks.position} />
          <div className="fill thx-sh" />
          <Chibi />
          <div className="thx-b">
            <h2 className="e c s2 w a" style={{ top: r(34), fontSize: r(42.7) }}>
              Thank you!
            </h2>
            <div className="thx a">
              <p>
                Cảm ơn bạn đã ghé thăm thiệp cưới của chúng mình.
                <br />
                Có bạn chung vui, ngày ấy thêm trọn vẹn.
              </p>
              <p>
                With all our love —<br />
                see you on our special day.
              </p>
            </div>
          </div>
        </section>
        <p className="foot">
          {wedding.couple.short}
          {d && ` · ${d.dd}.${d.mm}.${d.yyyy}`}
        </p>
      </main>

      {opened && vow.doves.every > 0 && <Doves every={vow.doves.every} />}
      {opened && <MusicButton />}
      {view === 'album' && <Album onClose={hide} />}
      {view === 'gift' && <GiftBox onClose={hide} />}
      {cover && <Cover guest={guest} onOpen={() => setOpened(true)} onGone={() => setCover(false)} />}
    </div>
  );
}
