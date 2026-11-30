import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:8081';

export default defineConfig({
  define: {
    global: 'window',
  },
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'sockjs-client': 'sockjs-client/dist/sockjs.js',
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendUrl,
        changeOrigin: true,
      },
      '/uploads': {
        target: backendUrl,
        changeOrigin: true,
      },
      // Flujo SSO (OIDC): inicio y vuelta del proveedor pasan por el mismo origen
      '/oauth2': {
        target: backendUrl,
      },
      '/login/oauth2': {
        target: backendUrl,
      },
      '/ws': {
        target: backendUrl,
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
