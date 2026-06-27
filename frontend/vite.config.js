import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // Optional: proxy /api calls to backend (alternative to CORS)
    // proxy: {
    //   '/api': 'http://localhost:5000'
    // }
  }
});
