import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    open: true,
    // 开发代理：浏览器请求 /api 由 vite 转发到后端，避免浏览器跨域 CORS 预检失败
    // 腾讯云服务器 8080 端口（80 端口被美缝系统占用）
    proxy: {
      '/api': {
        target: 'http://150.158.95.237:8080',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          // 不再需要手动设置 Host，nginx 用 server_name _ 通配
        }
      }
    }
  }
})
