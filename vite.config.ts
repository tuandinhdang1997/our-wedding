import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages phục vụ trang ở /our-wedding/ — script deploy đặt BASE_PATH; chạy trên máy thì là '/'.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  // / và /do/ cùng mở thiệp (link /do/ đã từng được gửi đi)
  build: { rolldownOptions: { input: { home: 'index.html', red: 'do/index.html' } } },
});
