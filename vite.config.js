import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 2026 },
  define: { __BUILD_ID__: JSON.stringify(Date.now().toString(36)) },
})
