import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // '@' always points to /src, wherever the file lives.
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // CSS minification only (whitespace): esbuild's syntax minifier would rewrite
  // physical offsets into `inset` and drop `calc()` wrappers, both of which
  // break older mobile browsers. Lightning CSS (the default) rewrites logical
  // properties and drops earlier fallbacks, so esbuild with whitespace-only
  // minification is the safe choice.
  esbuild: {
    minifyIdentifiers: false,
    minifySyntax: false,
    minifyWhitespace: true,
  },
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    cssMinify: 'esbuild',
  },
})
