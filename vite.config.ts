import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // GitHub Pages phục vụ trang ở /our-wedding/ — script deploy đặt BASE_PATH; chạy trên máy thì là '/'.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  // / và /do/ cùng mở bản đỏ rượu (bản chính) · /vow/: phù điêu trắng · /nau/: tông nâu vàng.
  build: { rolldownOptions: { input: { home: 'index.html', red: 'do/index.html', vow: 'vow/index.html', brown: 'nau/index.html' } } },
});
