import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const root = resolve(project, 'dist');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
};
try {
  const index = await stat(resolve(root, 'index.html'));
  if (!index.isFile()) throw new Error('missing index');
} catch {
  console.error('The production files are missing. Run npm run build in the project folder.');
  process.exit(1);
}

const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let address;
  try {
    const requested = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    address = resolve(root, '.' + (requested === '/' ? '/index.html' : requested));
    const relativePath = relative(root, address);
    if (relativePath.startsWith('..') || isAbsolute(relativePath)) {
      response.writeHead(403).end();
      return;
    }
    const info = await stat(address);
    if (!info.isFile()) throw new Error('not a file');
    response.writeHead(200, {
      'Content-Type': mimeTypes[extname(address).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(address).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
  }
});

server.on('error', error => {
  console.error('Unable to start the presentation:', error.message);
  process.exitCode = 1;
});

const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

server.listen(port, host, () => {
  const url = 'http://localhost:' + server.address().port + '/';
  console.log('Presentation: ' + url);
  console.log('Keep this window open during the presentation; press Ctrl+C to stop.');
  if (process.argv.includes('--no-open') || process.env.PORT || (process.platform === 'linux' && !process.env.DISPLAY)) return;
  const command = process.platform === 'win32' ? 'cmd.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/d', '/c', 'start', '', url] : [url];
  const opener = spawn(command, args, { detached: true, windowsHide: true, stdio: 'ignore' });
  opener.on('error', () => console.error('Open the URL shown above in your browser.'));
  opener.unref();
});
