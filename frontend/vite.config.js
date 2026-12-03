import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // History data comes from the recorder (backend/recorder) on this laptop
  server: { proxy: { '/api': 'http://127.0.0.1:8090' } },
});
