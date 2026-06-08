import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { IncomingMessage } from 'http'

const bypassHTML = (req: IncomingMessage) => {
  if (req.headers.accept && req.headers.accept.includes('html')) {
    return '/index.html';
  }
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
      '/items': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
      '/bookings': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
      '/escrow': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
      '/reviews': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
      '/chat/ws': {
        target: 'ws://localhost:8000',
        ws: true,
      },
      '/chat': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
      '/health': {
        target: 'http://localhost:8000',
        bypass: bypassHTML,
      },
    },
  },
})
