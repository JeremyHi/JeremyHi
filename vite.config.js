import { defineConfig } from 'vite'

export default defineConfig({
  appType: 'mpa',
  preview: {proxy: {'/api/pier-traffic': 'http://127.0.0.1:8094'}},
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
