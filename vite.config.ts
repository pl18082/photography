import { defineConfig } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const ALLOWED_ADOBE_HOST_RE = /^([a-z0-9-]+\.)*(adobe\.com|adobe\.io|adobe\.ly|ftcdn\.net)$/i;

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  server: {
    port: 5173,
    strictPort: false,
  },
  plugins: [
    {
      name: 'github-pages-spa-404',
      closeBundle() {
        const distDir = resolve(process.cwd(), 'dist');
        const indexHtml = resolve(distDir, 'index.html');
        const notFoundHtml = resolve(distDir, '404.html');
        if (existsSync(indexHtml)) {
          copyFileSync(indexHtml, notFoundHtml);
        }
      },
    },
    {
      name: 'lightroom-safe-proxy',
      configureServer(server) {
        server.middlewares.use('/api/lightroom-proxy', async (req: IncomingMessage, res: ServerResponse) => {
          try {
            const reqUrl = new URL(req.url || '', 'http://localhost');
            const target = reqUrl.searchParams.get('url');
            if (!target) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Missing url parameter' }));
              return;
            }

            const parsedTarget = new URL(target);
            if (
              parsedTarget.protocol !== 'https:' ||
              !ALLOWED_ADOBE_HOST_RE.test(parsedTarget.hostname)
            ) {
              res.statusCode = 403;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Domain not allowlisted. Only HTTPS Adobe Lightroom URLs are permitted.' }));
              return;
            }

            const upstream = await fetch(parsedTarget.toString(), {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/html, */*',
              },
              redirect: 'follow',
            });

            // Re-verify final redirected URL hostname against SSRF
            const finalUrl = new URL(upstream.url);
            if (finalUrl.protocol !== 'https:' || !ALLOWED_ADOBE_HOST_RE.test(finalUrl.hostname)) {
              res.statusCode = 403;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Redirect target outside Adobe allowlist.' }));
              return;
            }

            const rawText = await upstream.text();
            // Strip Adobe Oz/Spacecat XSSI prefix if present
            const cleaned = rawText.replace(/^\s*while\s*\(\s*1\s*\)\s*\{\s*\}\s*/, '');

            res.statusCode = upstream.status;
            res.setHeader('Content-Type', upstream.headers.get('content-type') || 'text/plain; charset=utf-8');
            res.end(cleaned);
          } catch {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Failed to fetch upstream Lightroom share URL.' }));
          }
        });
      },
    },
  ],
});
