import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 部署在 GitHub Pages 项目站点时，资源路径需要带仓库名前缀
export default defineConfig({
  base: '/mistake-book/',
  plugins: [react()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    host: true,
  },
})
