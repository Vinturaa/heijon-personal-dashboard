import { defineConfig } from 'vite'

export default defineConfig({
  base: '/heijon-personal-dashboard/',
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
  },
})
