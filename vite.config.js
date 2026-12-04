import { defineConfig } from 'vite';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || './';

export default defineConfig({
  root: 'argument-workshop',
  base: basePath.endsWith('/') ? basePath : basePath + '/',
  build: { outDir: '../workshop-dist' }
});
