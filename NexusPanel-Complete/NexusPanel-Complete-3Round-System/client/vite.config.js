import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { createReadStream, readFileSync, readdirSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const mediaPipeWasmDir = fileURLToPath(new URL('./node_modules/@mediapipe/tasks-vision/wasm/', import.meta.url))
const mediaPipeWasmFiles = readdirSync(mediaPipeWasmDir).filter(file => /\.wasm$|\.js$/.test(file))

function mediaPipeWasmAssets() {
  return {
    name: 'nexuspanel-mediapipe-wasm-assets',
    configureServer(server) {
      server.middlewares.use('/mediapipe-wasm', (req, res, next) => {
        const name = decodeURIComponent((req.url || '').split('?')[0].replace(/^\//, ''))
        if (!mediaPipeWasmFiles.includes(name)) return next()
        res.setHeader('Content-Type', extname(name) === '.wasm' ? 'application/wasm' : 'text/javascript; charset=utf-8')
        createReadStream(resolve(mediaPipeWasmDir, name)).pipe(res)
      })
    },
    generateBundle() {
      for (const name of mediaPipeWasmFiles) this.emitFile({ type: 'asset', fileName: `mediapipe-wasm/${name}`, source: readFileSync(resolve(mediaPipeWasmDir, name)) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), mediaPipeWasmAssets()],
})
