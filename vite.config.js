import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import cesium from 'vite-plugin-cesium';
// 端口 5174，别名 @/ 指向 src/，集成 Tailwind v4 与 Cesium 静态资源
export default defineConfig({
    base: '/smart-civil-defense/',
    plugins: [react(), tailwindcss(), cesium()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        port: 5174,
        open: true,
        host: true,
        allowedHosts: true,
    },
    preview: {
        port: 4174,
        open: true,
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
        chunkSizeWarningLimit: 3000,
    },
});
