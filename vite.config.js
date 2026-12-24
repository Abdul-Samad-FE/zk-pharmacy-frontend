import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: {
    // The backend allows exactly this origin, so fail instead of picking another port.
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    // Ant Design's first render is slow in jsdom.
    testTimeout: 20_000,
  },
})
