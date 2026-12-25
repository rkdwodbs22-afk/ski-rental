// 게시하기 전에 이 컴퓨터에서만 미리 봅니다. 실행: node tools/serve.mjs [포트]
// 실제 게시 주소와 같은 하위 경로로 열어서 링크 문제를 미리 찾을 수 있습니다.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = resolve(root, 'docs');
const base = new URL(JSON.parse(await readFile(join(root, 'site.config.json'), 'utf8')).siteUrl).pathname;
const port = Number(process.argv[2] ?? 4173);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.avif': 'image/avif', '.woff2': 'font/woff2' };

createServer(async (req, res) => {
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { return res.writeHead(400).end(); }
  if (path === '/' && base !== '/') return res.writeHead(302, { location: base }).end();
  const file = resolve(docs, path.startsWith(base) ? path.slice(base.length) : '404-none', path.endsWith('/') ? 'index.html' : '');
  try {
    if (file !== docs && !file.startsWith(docs + sep)) throw new Error('outside');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'content-length': body.length }).end(body);
  } catch (e) {
    if (e.code === 'EISDIR') return res.writeHead(301, { location: `${path}/` }).end();
    res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(join(docs, '404.html')));
  }
}).listen(port, '127.0.0.1', () => console.log(`미리보기: http://127.0.0.1:${port}${base}`));
