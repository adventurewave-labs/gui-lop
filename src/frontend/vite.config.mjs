import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { REACT_APP_API_URL } = loadEnv(mode, process.cwd(), 'REACT_APP_API_URL');
  const backend = 'http://localhost:3001';

  return {
    plugins: [react()],
    define: {
      'process.env.REACT_APP_API_URL': JSON.stringify(REACT_APP_API_URL ?? ''),
    },
    server: {
      host: process.env.HOST,
      port: Number(process.env.PORT || 3000),
      strictPort: true,
      proxy: {
        '/api': backend,
        '/livez': backend,
        '/ws': { target: backend, ws: true },
      },
    },
    build: {
      outDir: 'build',
      assetsDir: 'static',
      target: 'es2020',
      sourcemap: process.env.GENERATE_SOURCEMAP === 'true',
    },
  };
});
