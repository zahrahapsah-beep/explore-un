import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // find files next to index.html, so the game works in a folder like /my-3d-world/ too
  base: './',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})
