import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)));
export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version), 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    target: 'es2020',
    sourcemap: false,
    lib: { entry: 'src/main.jsx', name: 'NcxAppHostingTest', formats: ['iife'], fileName: () => 'app.js', cssFileName: 'app' }
  }
});
