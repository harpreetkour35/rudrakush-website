// Builds the shop pages (home, packs, about, help, licence, privacy, 404 and one page per product)
// from store.js, peaks.js and views.js. Run from the site folder: node tools/build_store.js
const fs = require('fs'), path = require('path');
global.window = global;
for (const f of ['store.js', 'peaks.js', 'views.js']) require(path.resolve(f));
const site = makeSite({ SITE, PRODUCTS, FAQ, PEAKS, link: PAGE_LINK, assets: '/', preview: false });
const { S, by, esc } = site, D = S.domain.replace(/\/$/, '');
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wght@900&family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;700&display=swap">
<link rel="stylesheet" href="/site.css">`;
const ICONS = `<meta name="theme-color" content="#0B0C0D">
<link rel="icon" href="/img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/icon-180.png">`;
const tail = `<script src="/store.js"></script>
<script src="/peaks.js"></script>
<script src="/views.js"></script>
<script src="/app.js"></script>
</body>
</html>
`;
const body = (id, html) => `${site.top(id)}
<main id="main" tabindex="-1">${html}</main>
${site.bottom}
${tail}`;
function write(file, text) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }
for (const id of site.pages) {
  const p = site.page(id), url = D + PAGE_LINK(id), prod = by[id];
  const img = D + '/' + (prod ? prod.img : 'img/share.jpg');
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
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}</head>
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
<link rel="stylesheet" href="/lab.css">
</head>
<body data-page="test">
${site.top('test')}
<main id="main" tabindex="-1">${fs.readFileSync('tools/lab.html', 'utf8')}</main>
${site.bottom}
${tail.replace('<script src="/app.js"></script>', '<script src="/app.js"></script>\n<script src="/lab.js"></script>')}`);
console.log('built', site.pages.length + 2, 'pages');
