import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // No proxy — the frontend intentionally calls both services directly
    // so the Network tab shows two distinct requests to two distinct origins.
  },
});
