import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

// Static preview serves the exact compiled assets used by the WordPress wrapper.
const html = readFileSync('index.html', 'utf8').replace('<script type="module" src="/src/main.jsx"></script>', '<link rel="stylesheet" href="/dist/app.css"><script defer src="/dist/app.js"></script>');
const files = new Map([['/', [html, 'text/html; charset=utf-8']], ['/dist/app.js', [readFileSync('dist/app.js'), 'text/javascript']], ['/dist/app.css', [readFileSync('dist/app.css'), 'text/css']]]);
createServer((request, response) => {
  const file = files.get(new URL(request.url, 'http://localhost').pathname);
  if (!file) { response.writeHead(404); response.end('Not found'); return; }
  response.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store' });
  response.end(file[0]);
}).listen(4173, '127.0.0.1', () => console.log('Compiled app preview: http://127.0.0.1:4173'));
