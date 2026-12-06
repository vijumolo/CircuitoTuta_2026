import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // La placa del diploma y los PDF viven en public/ y se copian tal cual.
    assetsInlineLimit: 0,
  },
})
