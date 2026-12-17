import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 相对路径同时支持本地预览和 GitHub Pages 项目子目录。
  base: './',
  plugins: [react()],
})
