import { defineConfig } from 'vite'
import { readdirSync } from 'node:fs'

export default defineConfig({
  base: './',
  define: {
    __MEMORY_FILES__: JSON.stringify(readdirSync('public/images/memories'))
  }
})
