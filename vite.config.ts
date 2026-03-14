import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

// ================================================================
// ARAHAN: Gantikan 'rpm-pi-tahun6' dengan nama repo GitHub anda
// Contoh: jika repo anda 'e-rpm-pi', tukar kepada '/e-rpm-pi/'
// ================================================================
const GITHUB_REPO_NAME = 'rpm-pi-tahun6';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const isProduction = mode === 'production';

  return {
    // base digunakan semasa build untuk GitHub Pages
    base: isProduction ? `/${GITHUB_REPO_NAME}/` : '/',

    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
