import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const ssrDir = path.join(root, '.ssr-tmp');
const distHtmlPath = path.join(root, 'dist', 'index.html');

const entryFile = fs.existsSync(path.join(ssrDir, 'entry-server.mjs'))
  ? path.join(ssrDir, 'entry-server.mjs')
  : path.join(ssrDir, 'entry-server.js');

const { render } = await import(pathToFileURL(entryFile).href);
const appHtml = render();

let html = fs.readFileSync(distHtmlPath, 'utf-8');
if (!html.includes('<div id="root"></div>')) {
  throw new Error('Could not find <div id="root"></div> placeholder in dist/index.html');
}

html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
fs.writeFileSync(distHtmlPath, html, 'utf-8');
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`Pre-rendered ${appHtml.length} chars of HTML into dist/index.html`);
