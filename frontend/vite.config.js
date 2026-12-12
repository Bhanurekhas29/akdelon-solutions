import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// PHP backend address (php -S on port 8000)
const PHP_BACKEND = 'http://127.0.0.1:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1', // IPv4, so http://localhost and http://127.0.0.1 both work
    port: 5173,
    proxy: {
      // API calls go to PHP
      '/api': { target: PHP_BACKEND, changeOrigin: true },
      // Uploaded images go to PHP
      '/media': { target: PHP_BACKEND, changeOrigin: true },
    },
  },
});
