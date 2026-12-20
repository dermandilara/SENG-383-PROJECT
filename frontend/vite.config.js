import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
  test: {
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/**/*.test.{js,jsx}'],
      // v1.0 gate: matches the backend's 60% minimum so CI fails if UI tests regress.
      thresholds: { statements: 60, branches: 60, functions: 60, lines: 60 }
    }
  }
});
