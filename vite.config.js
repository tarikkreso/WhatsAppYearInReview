import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [{
    name: 'production-social-url',
    transformIndexHtml(html) {
      // Use the assigned public address in local previews too.
      const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? '';
      const host = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(productionHost)
        ? productionHost
        : 'my-chat-wrapped.vercel.app';
      const origin = `https://${host}`;
      return {
        html: html.replace('content="/social-preview.png"', `content="${origin}/social-preview.png"`),
        tags: [{ tag: 'meta', attrs: { property: 'og:url', content: `${origin}/` }, injectTo: 'head' }],
      };
    },
  }],
});
