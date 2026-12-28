// Builds the shop pages (home, packs, help, licence, privacy, 404 and one page per product)
// from store.js, peaks.js and views.js. Run from the site folder: node tools/build_store.js
const fs = require('fs'), path = require('path');
global.window = global;
for (const f of ['store.js', 'peaks.js', 'views.js']) require(path.resolve(f));
const LAB = fs.readFileSync('tools/lab.html', 'utf8');
// ?v= changes whenever a file changes, so returning visitors never get an old copy
const v = f => `/${f}?v=${require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8)}`;
const site = makeSite({ LAB, SITE, PRODUCTS, FAQ, PEAKS, link: PAGE_LINK, assets: '/', preview: false });
const { S, by, esc } = site, D = S.domain.replace(/\/$/, '');
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;700&display=swap">
<link rel="preload" href="/fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('site.css')}">`;
const ICONS = `<meta name="theme-color" content="#0B0C0D">
<link rel="icon" href="${v('img/icon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${v('img/icon-180.png')}">`;
const LABCSS = `<link rel="stylesheet" href="${v('lab.css')}">`, LABJS = `<script src="${v('lab.js')}"></script>`;
const tail = `<script src="${v('store.js')}"></script>
<script src="${v('peaks.js')}"></script>
<script src="${v('views.js')}"></script>
<script src="${v('app.js')}"></script>
</body>
</html>
`;
const body = (id, html) => `${site.top(id)}
<main id="main" tabindex="-1">${html}</main>
${site.bottom}
${by[id] && by[id].lab ? tail.replace('</body>', LABJS + '\n</body>') : tail}`;
function write(file, text) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }
for (const id of site.pages) {
  const p = site.page(id), url = D + PAGE_LINK(id), prod = by[id];
  const img = D + '/' + (prod ? prod.img : 'img/share-afterhour.jpg');
  const ld = id === 'home'
    ? { '@context': 'https://schema.org', '@type': 'Organization', name: S.name, url: D + '/', logo: D + '/img/icon-180.png', sameAs: [S.youtube, S.instagram, S.soundcloud, S.spotify] }
    : prod ? { '@context': 'https://schema.org', '@type': 'Product', name: prod.name, description: prod.line, category: prod.type, brand: { '@type': 'Brand', name: S.name }, image: img, offers: { '@type': 'Offer', price: prod.price.toFixed(2), priceCurrency: 'CAD', availability: 'https://schema.org/InStock', url } } : null;
  const head = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(S.name)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta name="twitter:card" content="summary_large_image">
${ICONS}
${FONTS}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}${prod && prod.lab ? LABCSS + '\n' : ''}</head>
<body data-page="${id}">
`;
  write(id === 'home' ? 'index.html' : PAGE_LINK(id).slice(1) + 'index.html', head + body(id, p.html));
}
const nf = site.page('not-found');
write('404.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(nf.title)}</title>
<meta name="robots" content="noindex">
${ICONS}
${FONTS}

</head>
<body data-page="not-found">
` + body('not-found', nf.html));
// rudrakush.com/test/: the groove lab (tools/lab.html, lab.css, lab.js), hidden from search engines
write('test/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Groove lab | ${esc(S.name)}</title>
<meta name="robots" content="noindex">
${ICONS}
${FONTS}
${LABCSS}
</head>
<body data-page="test">
${site.top('test')}
<main id="main" tabindex="-1">${LAB}</main>
${site.bottom}
${tail.replace('</body>', LABJS + '\n</body>')}`);
// Old addresses that are no longer pages send visitors to the shop. The artist page is saved on the branch artist-page-saved-2026-12-27.
for (const old of ['artist', 'about']) write(old + '/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(S.name)}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${D}/">
<meta http-equiv="refresh" content="0; url=/">
</head>
<body><p><a href="/">Go to ${esc(S.name)}</a></p></body>
</html>
`);
console.log('built', site.pages.length + 2, 'pages');
