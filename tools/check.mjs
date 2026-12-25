// docs/ 결과물을 점검합니다. build.mjs가 끝날 때 자동으로 실행되고, 문제가 있으면 실패합니다.
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs');
const cfg = JSON.parse(await readFile(join(root, 'site.config.json'), 'utf8'));
const site = new URL(cfg.siteUrl);
const problems = [];
const seen = { title: new Map(), description: new Map() };

const files = (await readdir(docs, { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => f.split(sep).join('/')).sort();
const urls = [];
if (!(Date.parse(cfg.showOpenNow.from) <= Date.parse(cfg.showOpenNow.until))) problems.push('site.config.json: showOpenNow의 날짜를 확인하세요. 예: "2026-12-24"');

for (const file of files) {
  const html = await readFile(join(docs, file), 'utf8');
  const bad = (message) => problems.push(`${file}: ${message}`);
  const one = (re, name) => {
    const found = [...html.matchAll(re)];
    if (found.length !== 1) bad(`${name}이(가) ${found.length}개`);
    return found[0]?.[1] ?? '';
  };
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  const isError = file === '404.html';
  const pageUrl = new URL(file.replace(/index\.html$/, ''), site);

  for (const [key, value] of [['title', one(/<title>([^<]+)<\/title>/g, '제목')], ['description', one(/<meta name="description" content="([^"]+)"/g, '설명')]]) {
    if (seen[key].has(value)) bad(`${key}이 ${seen[key].get(value)}과 같음`);
    seen[key].set(value, file);
  }
  one(/<h1[ >]([\s\S]*?)<\/h1>/g, 'H1');
  if (!html.includes('<html lang="ko">')) bad('언어 표시 없음');
  const hidden = html.includes('<meta name="robots" content="noindex">');
  if (hidden === (cfg.searchVisible && !isError)) bad(`noindex가 설정과 다름 (searchVisible=${cfg.searchVisible})`);
  if (/확인 필요|undefined|NaN|\[object/.test(text)) bad('빈 값이나 작성 메모가 남아 있음');

  if (/<span class="keep">(?:(?!<\/span>)[\s\S])*<\/span>[가-힣]/.test(html)) bad('keep 묶음 바로 뒤에 글자가 붙어 있음. 조사까지 묶음 안에 넣으세요');
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) try { new Script(code); } catch (e) { bad(`자바스크립트 오류: ${e.message}`); }
  for (const [tag] of html.matchAll(/<img [^>]+>/g)) for (const attr of ['alt=', 'width=', 'height=']) if (!tag.includes(attr)) bad(`이미지에 ${attr} 없음: ${tag.slice(0, 80)}`);

  const targets = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]).concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])));
  for (const target of new Set(targets)) {
    if (target.startsWith('tel:')) { if (target !== `tel:${cfg.phone}`) bad(`전화번호가 설정과 다름: ${target}`); continue; }
    if (target.startsWith('#')) { if (!html.includes(`id="${target.slice(1)}"`)) bad(`없는 위치로 가는 링크: ${target}`); continue; }
    const url = new URL(target, isError ? site : pageUrl);
    if (url.origin !== site.origin) { if (url.protocol !== 'https:') bad(`https가 아닌 바깥 링크: ${target}`); continue; }
    if (!url.pathname.startsWith(site.pathname)) { bad(`사이트 경로를 벗어난 링크: ${target}`); continue; }
    const path = join(docs, decodeURIComponent(url.pathname.slice(site.pathname.length)), url.pathname.endsWith('/') ? 'index.html' : '');
    if (!existsSync(path)) bad(`깨진 링크: ${target}`);
  }

  if (isError) continue;
  urls.push(pageUrl.href);
  if (one(/<link rel="canonical" href="([^"]+)"/g, '대표 주소') !== pageUrl.href) bad('대표 주소가 페이지 주소와 다름');
  try {
    const shop = JSON.parse(one(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, '구조화 데이터'))['@graph'].find((x) => x['@id']?.endsWith('#shop'));
    if (shop.telephone.replace(/^\+82-/, '0') !== cfg.phone || !text.includes(cfg.phone)) bad('구조화 데이터의 전화번호가 화면과 다름');
    if (!cfg.address.full.includes(shop.address.streetAddress) || !text.includes(cfg.address.full)) bad('구조화 데이터의 주소가 화면과 다름');
  } catch (e) { bad(`구조화 데이터를 읽을 수 없음: ${e.message}`); }
}

const listed = [...(await readFile(join(docs, 'sitemap.xml'), 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
if (listed.join() !== [...urls].sort().join()) problems.push('sitemap.xml의 목록이 실제 페이지와 다름');
if (/^Disallow:\s*\//m.test(await readFile(join(docs, 'robots.txt'), 'utf8'))) problems.push('robots.txt가 로봇을 막고 있어 noindex를 읽지 못함');

if (problems.length) {
  console.error(`점검 실패 ${problems.length}건\n- ${problems.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`점검 통과: ${relative(root, docs)}/ 안의 ${files.length}개 페이지`);
}
