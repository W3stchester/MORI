import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const result = await build({
  absWorkingDir: project,
  entryPoints: ['src/main.js'],
  entryNames: 'presentation',
  bundle: true,
  format: 'iife',
  write: false,
  minify: true,
  legalComments: 'inline',
  target: ['chrome100', 'edge100', 'firefox100'],
  outdir: 'standalone-build',
  loader: { '.woff': 'dataurl', '.woff2': 'dataurl', '.png': 'dataurl', '.jpg': 'dataurl' },
});

const javascript = result.outputFiles.find(file => file.path.endsWith('.js'));
const stylesheet = result.outputFiles.find(file => file.path.endsWith('.css'));
if (!javascript || !stylesheet || result.outputFiles.length !== 2) {
  throw new Error('Expected exactly one bundled script and one embedded-font stylesheet.');
}
const html = await readFile(resolve(project, 'index.html'), 'utf8');
const script = javascript.text.replace(/<\/script/gi, '<\\/script');
const style = stylesheet.text.replace(/<\/style/gi, '<\\/style');
const output = html
  .replace('</head>', () => '<style>' + style + '</style>\n</head>')
  .replace('<script type="module" src="/src/main.js"></script>', () => '<script>' + script + '</script>');
const destination = resolve(project, 'اجرای اسلاید.html');
await writeFile(destination, output, 'utf8');
console.log('Standalone HTML: ' + destination + ' (' + Math.round(Buffer.byteLength(output)/1024) + ' KiB)');
