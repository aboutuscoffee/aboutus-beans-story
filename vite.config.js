import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ビルドごとの番号。公開中の番号(version.json)と違えば、開いている画面が古いと分かる
const BUILD_ID = String(Date.now())

const versionFile = () => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), versionFile()],
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  base: '/aboutus-beans-story/',
  server: { port: 5179 },
})
