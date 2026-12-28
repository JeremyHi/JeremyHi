import {path} from './scripts/scenes/river-path.mjs'
import { defineConfig } from 'vite'

export default defineConfig({
  define: {__RIVER_PATH__: JSON.stringify(path)},
  appType: 'mpa',
  preview: {proxy: {'/api/pier-traffic': 'http://127.0.0.1:8094'}},
  base: process.env.NODE_ENV === "production" ? "/assets/js/dist/" : "/",
  build: {
    // Output to assets/js for the static site generator
    outDir: 'assets/js/dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        typing: 'src/typing-effect.ts',
        flight: 'src/flight.ts'
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]'
      }
    }
  }
})
