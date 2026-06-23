import { defineConfig } from 'vite';
import relay from 'vite-plugin-relay';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [relay, react()],
  server: {
    port: 5173,
    // No proxy — frontend intentionally calls services directly (Phase 1)
    // and gateway directly (Phase 2) so DevTools shows distinct requests.
  },
});
