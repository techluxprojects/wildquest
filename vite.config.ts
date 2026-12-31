import { defineConfig } from 'vite'

export default defineConfig({
  optimizeDeps: { include: ['sql.js'] },
  server: { watch: { ignored: ['**/public/trailer.mp4', '**/audio-sources/**', '**/original-assets/**', '**/*.zip', '**/tmp/**', '**/public/audio/**'] } },
})
