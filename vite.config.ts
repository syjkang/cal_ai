import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // 외부 접속 허용 (WSL 환경)
    open: true, // 브라우저 자동 열기
    proxy: {
      '/api': {
        target: 'http://localhost:3001', // Express 서버 포트
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
