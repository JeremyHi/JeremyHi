import { defineConfig } from 'vite'

export default defineConfig({
  appType: 'mpa',
  build: {
    // Output to assets/js for the static site generator
    outDir: 'assets/js/dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        typing: 'src/typing-effect.ts',
        copy: 'src/copy.ts',
        accordion: 'src/accordion.ts',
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
