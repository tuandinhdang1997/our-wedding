import { MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Countdown } from './components/Countdown';
import { Couple } from './components/Couple';
import { Cover } from './components/Cover';
import { Events } from './components/Events';
import { Gallery } from './components/Gallery';
import { Gift } from './components/Gift';
import { Guestbook } from './components/Guestbook';
import { Hero } from './components/Hero';
import { Intro } from './components/Intro';
import { MusicPlayer, MusicProvider } from './components/Music';
import { Nav } from './components/Nav';
import { Rsvp } from './components/Rsvp';
import { Story } from './components/Story';
import { ThankYou } from './components/ThankYou';

export default function App() {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    // Luôn bắt đầu từ bìa thiệp ở đầu trang.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <MusicProvider>
        {!opened && <Cover onDone={() => setOpened(true)} />}
        {opened && <Nav />}
        <main inert={!opened}>
          <Hero ready={opened} />
          <Intro />
          <Couple />
          <Story />
          <Countdown />
          <Events />
          <Gallery />
          <Rsvp />
          <Guestbook />
          <Gift />
          <ThankYou />
        </main>
        {opened && <MusicPlayer />}
      </MusicProvider>
    </MotionConfig>
  );
}
