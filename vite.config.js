import { defineConfig } from 'vite';
import { sites } from '@openai/sites-vite-plugin';
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

export default defineConfig({
  plugins: [
    sites(),
    {
      name: 'static-site-worker',
      closeBundle() {
        mkdirSync('dist/server', { recursive: true });
        mkdirSync('dist/public', { recursive: true });
        cpSync('dist/assets', 'dist/public/assets', { recursive: true });
        cpSync('dist/index.html', 'dist/public/index.html');
        cpSync('dist/vite.svg', 'dist/public/vite.svg');
        const assets = {
          '/': { body: readFileSync('dist/index.html', 'utf8'), type: 'text/html; charset=utf-8' },
          '/index.html': { body: readFileSync('dist/index.html', 'utf8'), type: 'text/html; charset=utf-8' },
          '/vite.svg': { body: readFileSync('dist/vite.svg', 'utf8'), type: 'image/svg+xml' },
        };
        for (const filename of readdirSync('dist/assets')) {
          assets[`/assets/${filename}`] = {
            body: readFileSync(`dist/assets/${filename}`, 'utf8'),
            type: filename.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8',
          };
        }
        writeFileSync('dist/server/index.js', `const assets = ${JSON.stringify(assets)}; export default { fetch(request) { const path = new URL(request.url).pathname; const asset = assets[path] || assets['/']; return new Response(asset.body, { headers: { 'content-type': asset.type, 'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' } }); } };\n`);
      },
    },
  ],
});
