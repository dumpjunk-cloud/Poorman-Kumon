import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Poorman-Kumon/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
  },
});