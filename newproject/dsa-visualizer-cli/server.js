import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const SHARED_DIRS = [
  { prefix: '/src/algorithms/', dir: path.resolve(__dirname, 'src', 'algorithms') },
  { prefix: '/src/engine/', dir: path.resolve(__dirname, 'src', 'engine') }
];
const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function resolveSafePath(pathname) {
  for (const { prefix, dir } of SHARED_DIRS) {
    if (pathname.startsWith(prefix)) {
      const relative = pathname.slice(prefix.length);
      const resolved = path.resolve(dir, relative);
      if (resolved.startsWith(dir + path.sep)) {
        return resolved;
      }
      return null;
    }
  }

  const relativePublic = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(PUBLIC_DIR, relativePublic);
  if (resolved === PUBLIC_DIR || resolved.startsWith(PUBLIC_DIR + path.sep)) {
    return resolved;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const filePath = resolveSafePath(reqUrl.pathname);

  // Security: prevent path traversal outside allowed directories
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`🌐 DSA Visualizer Web Server running at http://localhost:${PORT}`);
});
