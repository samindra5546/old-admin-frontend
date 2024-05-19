import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  plugins: [react(), svgr()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 5000
  },
  resolve: {
    alias: {
      '@images': resolve('./src/images')
    }
  },
  define: {
    'process.env': {}
  },
  preview: {
    host: '192.168.169.126', // Listen on all network interfaces
    port: 5000       // Specify the port if needed
  }
});