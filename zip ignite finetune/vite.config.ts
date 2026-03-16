import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";

import path from "path";
import fs from "fs";
import type { ViteDevServer } from "vite";
import { componentTagger } from "lovable-tagger";
const BASE_URL = '/oxfordignite/';
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  let resourceTarget = env.VITE_RESOURCE_TARGET || 'http://localhost';
  try {
    const parsed = new URL(resourceTarget);
    resourceTarget = parsed.origin;
  } catch {
    // ignore
  }

  const targetHost = (() => {
    try {
      return new URL(resourceTarget).hostname;
    } catch {
      return '';
    }
  })();

  const shouldServeLocalOAResources = targetHost === 'localhost' || targetHost === '127.0.0.1';

  return {
    server: {
      host: "::",
      port: 8080,
      fs: {
        allow: [path.resolve(__dirname, '.')],
      },
      proxy: {
        ...(shouldServeLocalOAResources
          ? {}
          : {
              '/OA_Resources': {
                target: resourceTarget,
                changeOrigin: true,
                secure: false,
              },
            }),
      },
    },
    plugins: [
      react(),
      mode === "development" && componentTagger(),
      {
        name: 'serve-local-oa-resources',
        configureServer(server: ViteDevServer) {
          if (!shouldServeLocalOAResources) {
            return;
          }

          const oaResourcesPath = path.resolve(__dirname, 'OA_Resources');

          const getContentType = (filePath: string) => {
            const ext = path.extname(filePath).toLowerCase();
            switch (ext) {
              case '.html':
                return 'text/html; charset=utf-8';
              case '.js':
                return 'application/javascript; charset=utf-8';
              case '.css':
                return 'text/css; charset=utf-8';
              case '.json':
                return 'application/json; charset=utf-8';
              case '.svg':
                return 'image/svg+xml';
              case '.png':
                return 'image/png';
              case '.jpg':
              case '.jpeg':
                return 'image/jpeg';
              case '.gif':
                return 'image/gif';
              case '.woff':
                return 'font/woff';
              case '.woff2':
                return 'font/woff2';
              case '.ttf':
                return 'font/ttf';
              default:
                return 'application/octet-stream';
            }
          };

          server.middlewares.use('/OA_Resources', (req, res, next) => {
            if (!req.url) {
              return next();
            }

            const urlPath = decodeURIComponent(req.url.split('?')[0]);
            const safeRelPath = urlPath.replace(/\\/g, '/');
            const absPath = path.resolve(oaResourcesPath, '.' + safeRelPath);

            if (!absPath.startsWith(oaResourcesPath)) {
              res.statusCode = 403;
              res.end('Forbidden');
              return;
            }

            let stat: fs.Stats;
            try {
              stat = fs.statSync(absPath);
            } catch {
              return next();
            }

            const filePath = stat.isDirectory() ? path.join(absPath, 'index.html') : absPath;
            if (!fs.existsSync(filePath)) {
              return next();
            }

            try {
              res.setHeader('Content-Type', getContentType(filePath));
              fs.createReadStream(filePath).pipe(res);
            } catch {
              return next();
            }
          });
        },
      },
    ].filter(Boolean),
    base: BASE_URL,
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});


