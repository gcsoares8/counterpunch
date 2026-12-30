// A tiny static server for local play: no dependencies, answers only on this machine.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.PORT) || 8790;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};

const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = normalize(path === '/' ? 'index.html' : path.slice(1));
    // Serve only the page and its source, never dotfiles or anything outside.
    if (relative !== 'index.html' && !relative.startsWith(`src${sep}`)) throw new Error('not served');
    const body = await readFile(join(root, relative));
    response.writeHead(200, { 'Content-Type': types[extname(relative)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE'
    ? `Port ${port} is already in use. If Counterpunch is already open, use http://127.0.0.1:${port}. Otherwise set PORT to another number.`
    : error.message);
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => console.log(`Counterpunch is running at http://127.0.0.1:${port}`));
