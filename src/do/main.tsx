import '@fontsource/monsieur-la-doulaise/latin-400.css';
import '@fontsource/pinyon-script/latin-400.css';
import '@fontsource/pinyon-script/vietnamese-400.css';
import '@fontsource/prata/latin-400.css';
import '@fontsource/prata/vietnamese-400.css';
import '@fontsource/lora/latin-400.css';
import '@fontsource/lora/vietnamese-400.css';
import '@fontsource/lora/latin-600.css';
import '@fontsource/lora/vietnamese-600.css';
import '@fontsource/lora/latin-400-italic.css';
import '@fontsource/lora/vietnamese-400-italic.css';
import '@fontsource/cormorant/latin-400.css';
import '@fontsource/cormorant/vietnamese-400.css';
import '@fontsource/oranienbaum/latin-400.css';
import '../vow/vow.css';
import './do.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MusicProvider } from '../lib/music';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MusicProvider>
      <App />
    </MusicProvider>
  </StrictMode>,
);
