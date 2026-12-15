import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // GitHub Pages phục vụ trang ở /our-wedding/ — script deploy đặt BASE_PATH; chạy trên máy thì là '/'.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  // Ba trang: / (tông nâu vàng), /vow/ (phù điêu trắng) và /do/ (đỏ rượu).
  build: { rolldownOptions: { input: { main: 'index.html', vow: 'vow/index.html', red: 'do/index.html' } } },
});
