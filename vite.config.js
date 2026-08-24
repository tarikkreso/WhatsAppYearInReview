import { defineConfig } from 'vite';
import { sites } from '@openai/sites-vite-plugin';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';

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
        writeFileSync('dist/server/index.js', `export default { async fetch(request, env) { const response = await env.ASSETS.fetch(request); if (response.status !== 404) return response; const url = new URL(request.url); if (url.pathname === '/' || !url.pathname.includes('.')) return env.ASSETS.fetch(new Request(new URL('/index.html', url), request)); return response; } };\n`);
      },
    },
  ],
});
