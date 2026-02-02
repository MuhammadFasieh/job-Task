import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// Simple Vite config for React SPA
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  }
});

