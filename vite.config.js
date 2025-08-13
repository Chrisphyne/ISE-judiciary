import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    port: 7200,
    host: true,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:7100',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: process.env.VITE_API_URL || 'http://localhost:7100',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: mode === 'development',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts']
        }
      }
    }
  },
  define: {
    // Make environment variables available to the frontend
    'import.meta.env.VITE_IPRS_API_URL': JSON.stringify(process.env.IPRS_API_URL),
    'import.meta.env.VITE_IPRS_API_TOKEN': JSON.stringify(process.env.IPRS_API_TOKEN),
    'import.meta.env.VITE_API_URL': JSON.stringify(process.env.VITE_API_URL)
  }
}))