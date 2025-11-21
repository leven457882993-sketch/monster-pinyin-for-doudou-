import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Polyfill process.env for the Gemini SDK to work in Vite
    'process.env': process.env
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});