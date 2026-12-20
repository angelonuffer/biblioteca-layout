import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte()],
  server: {
    allowedHosts: [
      'dc01bad1-7547-4a30-b900-ed2592ea83fd--5173.northcentralus.adcproxy.io',
    ],
  },
})
