// Local test server, reachable from this computer only: node serve.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT) || 4321;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
};

// Browsers send the cookies of every localhost project along, which can exceed Node's 16 KB default.
const MAX_HEADER_BYTES = 256 * 1024;

createServer({ maxHeaderSize: MAX_HEADER_BYTES }, async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path));
    const type = TYPES[extname(file)];
    if (!type || !file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) throw new Error('Not served');
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Count is running on http://localhost:${PORT}`));
