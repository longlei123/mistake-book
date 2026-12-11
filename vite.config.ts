import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 构建时部署在 GitHub Pages 项目站点，资源路径需带仓库名前缀；
// 本地 dev 仍从根路径访问，避免 localhost:5173 打不开。
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/mistake-book/' : '/',
  plugins: [react()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    host: true,
  },
}))
