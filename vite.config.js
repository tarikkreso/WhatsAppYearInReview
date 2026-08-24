import { defineConfig } from 'vite';
import { sites } from '@openai/sites-vite-plugin';
import { mkdirSync, writeFileSync } from 'node:fs';

export default defineConfig({
  plugins: [
    sites(),
    {
      name: 'static-site-worker',
      closeBundle() {
        mkdirSync('dist/server', { recursive: true });
        writeFileSync('dist/server/index.js', `export default { fetch(request, env) { return env.ASSETS.fetch(request); } };\n`);
      },
    },
  ],
});
