import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Isolate vendor libraries into separate chunks
          if (id.includes('node_modules/recharts')) return 'vendor-recharts';
          if (id.includes('node_modules/axios')) return 'vendor-axios';
          if (id.includes('node_modules/react-icons')) return 'vendor-icons';
          
          // Isolate dashboard components into separate chunks for lazy loading
          if (id.includes('FarmerDashboard')) return 'chunk-farmer';
          if (id.includes('ExpertDashboard')) return 'chunk-expert';
          if (id.includes('AdminDashboard')) return 'chunk-admin';
        },
      },
    },
    chunkSizeWarningLimit: 600, // Increased limit to reflect realistic first-load chunk size
  },
})
