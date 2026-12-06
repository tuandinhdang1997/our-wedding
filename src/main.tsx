import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Font tự host (đã có bộ ký tự tiếng Việt) — trình duyệt chỉ tải phần ký tự cần dùng.
import '@fontsource/great-vibes/400.css';
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/be-vietnam-pro/300.css';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/500.css';

import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
