import { useMusic } from '../lib/music';

export function MusicButton() {
  const m = useMusic();
  return (
    <button type="button" className={`mus ${m.playing ? 'on' : ''}`} onClick={m.toggle} aria-label={m.playing ? 'Tắt nhạc' : 'Bật nhạc'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.2L12 18.500v-13L7.200 9.500H4Z" />
        {m.playing ? <path d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.800a7.500 7.500 0 0 1 0 10.400" /> : <path d="m16 9.800 4.500 4.500m0-4.500L16 14.300" />}
      </svg>
    </button>
  );
}
