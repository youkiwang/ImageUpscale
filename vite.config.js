import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  base: './',
  plugins: [
    viteStaticCopy({
      targets: [2, 4].map(scale => ({
        src: `node_modules/@upscalerjs/esrgan-thick/models/x${scale}`,
        dest: 'models',
      })),
    }),
  ],
})
