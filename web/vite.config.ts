import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // = APP_URL in api/.env
    strictPort: true,
    // The browser only ever talks to localhost:5173. Vite forwards /api/* to the API.
    // Same origin for the browser = no CORS setup, and the auth cookie (step 6) just works.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
