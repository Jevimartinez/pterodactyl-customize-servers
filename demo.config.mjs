import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
export default defineConfig({
    esbuild: { jsx: 'automatic' },
    resolve: { alias: [
        { find: /^@pterodactyl\/sdk(\/theme)?$/, replacement: fileURLToPath(new URL('./demo/sdk.jsx', import.meta.url)) },
    ] },
    server: { host: '127.0.0.1', open: false },
});
