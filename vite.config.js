import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { cleanBase } from './src/lib/base.js'

// https://vite.dev/config/
export default defineConfig({
  // BASE_PATH is the folder on the host, such as /FalconStGarage on GitHub Pages.
  base: `${cleanBase(process.env.BASE_PATH)}/`,
  plugins: [react()],
})
