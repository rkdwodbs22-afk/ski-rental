// 사이트를 만듭니다. 실행: node build.mjs  결과: docs/
// 사이트 주소와 검색 공개 여부는 site.config.json 한 곳에서 정합니다.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { notFound, pages } from './src/pages.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFile(join(root, path), 'utf8');
const cfg = JSON.parse(await read('site.config.json'));
const photos = JSON.parse(await read('src/photos.json'));
// 편의 기능의 자바스크립트는 쓰는 페이지에만 넣습니다. 따로 내려받는 파일이 없어 늦게 뜨거나 빠지지 않습니다.
const scripts = {};
for (const file of await readdir(join(root, 'src/js'))) scripts[file.slice(0, -3)] = (await read(`src/js/${file}`)).replace(/^\s*\/\/.*\n/gm, '').replace(/^\s+/gm, '');
const script = (...names) => `<script>${names.map((name) => scripts[name]).join('')}</script>`;
const site = new URL(cfg.siteUrl);
if (!site.pathname.endsWith('/')) throw new Error('siteUrl은 /로 끝나야 합니다.');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const abs = (path) => new URL(path, site).href;
const tel = `tel:${cfg.phone}`;
const [year, month, day] = cfg.checkedOn.split('-').map(Number);

// 페이지 안의 주소는 모두 상대 경로라서 저장소 하위 경로에서도, 도메인 바로 아래에서도 그대로 동작합니다.
// 404 페이지만 어느 깊이에서든 열리므로 사이트 경로를 붙입니다.
function helpers(slug) {
  const up = slug === '404' ? site.pathname : slug ? '../' : '';
  const set = (name, ext) => photos[name].widths.map((w) => `${up}img/${name}-${w}.${ext} ${w}w`).join(', ');
  const largest = (name) => `${up}img/${name}-${photos[name].widths.at(-1)}.jpg`;
  const size = (name) => `width="${photos[name].width}" height="${photos[name].height}"`;
  return {
    cfg, tel, up, script, largest,
    to: (page) => (page ? `${up}${page}/` : up || './'),
    // "지금은 영업시간입니다" 줄입니다. 뒤에 붙일 말을 영업 중일 때와 아닐 때로 나눠 받습니다.
    openNow: (yes, no) => `<p class="now" data-open="${cfg.hours.open}" data-close="${cfg.hours.close}" data-from="${cfg.showOpenNow.from}" data-until="${cfg.showOpenNow.until}" data-yes="${esc(yes)}" data-no="${esc(no)}" hidden></p>${script('now')}`,
    photo: (name, { alt, sizes, eager = false }) => `<picture><source type="image/avif" srcset="${set(name, 'avif')}" sizes="${sizes}"><img src="${largest(name)}" srcset="${set(name, 'jpg')}" sizes="${sizes}" ${size(name)} alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></picture>`,
    // 첫 화면 사진: 휴대전화에는 세로로 자른 사진을 씁니다.
    heroPhoto: (alt) => `<picture class="hero-photo">
    <source media="(max-width:639px)" type="image/avif" srcset="${set('hero-tall', 'avif')}" sizes="100vw">
    <source media="(max-width:639px)" type="image/jpeg" srcset="${set('hero-tall', 'jpg')}" sizes="100vw">
    <source type="image/avif" srcset="${set('hero-wide', 'avif')}" sizes="100vw">
    <img src="${largest('hero-wide')}" srcset="${set('hero-wide', 'jpg')}" sizes="100vw" ${size('hero-wide')} alt="${esc(alt)}" fetchpriority="high">
  </picture>`,
  };
}

const shop = {
  '@type': 'SportingGoodsStore',
  '@id': abs('#shop'),
  name: cfg.fullName,
  alternateName: cfg.otherNames,
  description: '지산리조트 근처에서 스키·스노보드 장비와 스키복·보드복을 빌려주고 스키·스노보드 강습을 하는 렌탈샵입니다.',
  url: abs(''),
  telephone: `+82-${cfg.phone.slice(1)}`,
  image: [abs('img/hero-wide-1440.jpg'), abs('img/boards-1200.jpg'), abs('img/wear-room-1123.jpg')],
  address: { '@type': 'PostalAddress', streetAddress: cfg.address.street, addressLocality: cfg.address.city, addressRegion: cfg.address.region, postalCode: cfg.address.postalCode, addressCountry: 'KR' },
  geo: { '@type': 'GeoCoordinates', latitude: cfg.address.lat, longitude: cfg.address.lng },
  hasMap: cfg.links.naverMap,
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: `${String(cfg.hours.open).padStart(2, '0')}:00`,
    closes: `${String(cfg.hours.close).padStart(2, '0')}:00`,
  }],
  makesOffer: ['스키 장비 대여', '스노보드 장비 대여', '스키복·보드복 대여', '스키 강습', '스노보드 강습'].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
  sameAs: [cfg.links.naverMap, cfg.links.googleMap, cfg.links.instagram],
};

const structuredData = (page) => JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    shop,
    page.slug
      ? { '@type': 'BreadcrumbList', itemListElement: [['첫 화면', ''], [page.nav, `${page.slug}/`]].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })) }
      : { '@type': 'WebSite', '@id': abs('#website'), name: cfg.fullName, url: abs(''), inLanguage: 'ko', publisher: { '@id': abs('#shop') } },
  ],
}).replace(/</g, '\\u003c');

const menu = pages.filter((p) => p.slug);
// 페이지를 옮길 때 화면이 부드럽게 바뀌게 합니다. style.css에 두면 첫 화면을 그릴 때까지 읽지 못해 가끔 빠집니다.
const fade = '<style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>';

function render(page) {
  const h = helpers(page.slug);
  const isError = page.slug === '404';
  const current = (slug) => (slug === page.slug ? ' aria-current="page"' : '');
  const items = (list) => list.map((p) => `<li><a href="${h.to(p.slug)}"${current(p.slug)}>${p.nav}</a></li>`).join('');
  const url = abs(page.slug ? `${page.slug}/` : '');
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${cfg.searchVisible && !isError ? '' : '<meta name="robots" content="noindex">\n'}${isError ? '' : `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="${esc(cfg.fullName)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs('img/share.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
`}<meta name="theme-color" content="#061A40">
<link rel="icon" type="image/png" sizes="48x48" href="${h.up}img/icon-48.png">
<link rel="apple-touch-icon" href="${h.up}img/icon-180.png">
<link rel="preload" as="font" type="font/woff2" href="${h.up}fonts/display.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="${h.up}fonts/text-400.woff2" crossorigin>
${fade}
<link rel="stylesheet" href="${h.up}style.css">
${isError ? '' : `<script type="application/ld+json">${structuredData(page)}</script>\n`}</head>
<body>
<a class="skip" href="#main">본문으로 바로가기</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="${h.to('')}" translate="no"><img src="${h.up}img/print-white.png" width="260" height="111" alt="">${cfg.name}</a>
    <nav class="nav" aria-label="주 메뉴"><ul>${items(menu)}</ul><a class="btn btn-call" href="${tel}">전화 ${cfg.phone}</a></nav>
    <details class="menu"><summary><span class="open">메뉴</span><span class="shut">닫기</span></summary><nav aria-label="전체 메뉴"><ul>${items(pages)}</ul></nav></details>
  </div>
</header>
<main id="main">${page.body(h)}
</main>
<footer class="foot">
  <div class="wrap">
    <div>
      <p class="foot-name" translate="no">${cfg.fullName}</p>
      <address>${cfg.address.full}<br><a href="${tel}">${cfg.phone}</a></address>
      <p>영업시간 ${cfg.hours.text}</p>
    </div>
    <nav aria-label="바닥글 메뉴"><ul>${items(pages)}<li><a href="${cfg.links.instagram}">인스타그램</a></li></ul></nav>
    <p class="checked">${year}년 ${month}월 ${day}일 기준 안내입니다.</p>
  </div>
</footer>
<nav class="bar" aria-label="빠른 메뉴"><a class="call" href="${tel}">전화하기</a><a href="${h.to('price')}"${current('price')}>요금</a><a href="${h.to('pickup')}"${current('pickup')}>픽업</a><a href="${h.to('location')}"${current('location')}>길찾기</a></nav>
${script('menu')}
</body>
</html>
`;
}

const out = join(root, 'docs');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'src/img'), join(out, 'img'), { recursive: true });
await cp(join(root, 'src/fonts'), join(out, 'fonts'), { recursive: true });
await writeFile(join(out, 'style.css'), `${await read('src/fonts.css')}\n${await read('src/style.css')}`);
for (const page of pages) {
  await mkdir(join(out, page.slug), { recursive: true });
  await writeFile(join(out, page.slug, 'index.html'), render(page));
}
await writeFile(join(out, '404.html'), render(notFound));
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${abs(p.slug ? `${p.slug}/` : '')}</loc><lastmod>${cfg.checkedOn}</lastmod></url>`).join('\n')}
</urlset>
`);
// 검색 로봇의 접근은 막지 않습니다. 막으면 각 페이지의 noindex를 읽지 못합니다.
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('sitemap.xml')}\n`);
await writeFile(join(out, '.nojekyll'), '');
if (!site.hostname.endsWith('.github.io')) await writeFile(join(out, 'CNAME'), `${site.hostname}\n`);

console.log(`docs/ 완성: ${pages.length}페이지, 주소 ${site.href}, 검색 ${cfg.searchVisible ? '공개' : '비공개(noindex)'}`);
await import('./tools/check.mjs');
