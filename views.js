// Draws every page from store.js. Used by the preview in the browser and by build.js when it writes the real site.
// env.link turns a page id into an address. env.preview shows placeholders and draft notes.
(typeof window === 'object' ? window : globalThis).makeSite = env => {
const { LAB = '', SITE: S, PRODUCTS: P, FAQ, PEAKS, link: L, assets: A = '', preview = false } = env;
const by = Object.fromEntries(P.map(p => [p.id, p]));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => n ? S.currency + (n % 1 ? n.toFixed(2) : n) : 'Free';
const ICON = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' };
const packs = P.filter(p => ['Sample pack', 'Template'].includes(p.type));
const courses = P.filter(p => p.type === 'Course'), bundles = P.filter(p => p.type === 'Bundle');
const courseBundles = bundles.filter(b => b.items.some(i => by[i].type === 'Course'));
const free = P.find(p => p.type === 'Free pack'), featured = packs.find(p => p.audio);
const has = { packs: packs.some(p => p.type === 'Sample pack'), templates: packs.some(p => p.type === 'Template'), courses: !!courses.length, bundles: !!bundles.length, free: !!free, policies: !!S.policiesConfirmed || preview };
const packsName = has.packs && has.templates ? 'Packs and templates' : has.packs ? 'Sample packs' : 'Ableton templates';
const genres = [...new Set(packs.map(p => p.genre.toLowerCase()))].sort().join(' and ');
const headline = `${has.packs && has.templates ? 'Sample packs and Ableton templates' : has.packs ? 'Sample packs' : 'Ableton templates'}${has.courses ? ' and courses' : ''} for ${genres}`;
const types = ['All', ...new Set(packs.map(p => p.type))].filter((t, i, l) => l.length > 2 || i === 0);
const faq = FAQ.filter(([, , need]) => !need || has[need]);
const worth = b => b.items.reduce((t, i) => t + by[i].price, 0);
const nav = [['packs', has.packs ? 'Packs' : 'Templates'], has.courses && ['courses', 'Courses'], has.bundles && ['bundles', 'Bundles'], ['about', 'Artist'], ['help', 'Help']].filter(Boolean);
const section = id => by[id] ? { Course: 'courses', Bundle: 'bundles', 'Free pack': 'free-pack' }[by[id].type] || 'packs' : id;

/* ---------- pieces ---------- */
const tag = (p, inline) => p.placeholder ? `<span class="tag${inline ? ' in' : ''}">Placeholder</span>` : '';
const playBtn = p => p.audio ? `<button class="pp" type="button" data-play="${p.id}" aria-label="Play ${esc(p.name)} preview">${ICON.play}</button>` : '';
const wave = p => `<div class="wave" data-wave="${p.id}" aria-hidden="true">${PEAKS[p.audio].map(h => `<i style="height:${Math.max(6, h)}%"></i>`).join('')}</div>`;
const cover = (p, sq) => p.items && p.img ? `<img src="${A}${sq && p.square || p.img}" alt="" loading="lazy">` : p.items ? `<div class="stack3${p.items.length === 2 ? ' two' : ''}">${p.items.map(i => `<img src="${A}${by[i].img}" alt="">`).join('')}</div>` : `<img src="${A}${p.img}" alt="" loading="lazy">`;
// Cards are 16:9 so template artwork shows in full. A square cover sits whole on a blurred copy of itself.
const cardArt = p => p.items || p.wide ? cover(p) : `<img class="blur" src="${A}${p.img}" alt="" loading="lazy"><img class="whole" src="${A}${p.img}" alt="" loading="lazy">`;
const buyLink = (p, c, t) => `<a class="${c}" href="${p.buy}" target="_blank" rel="noopener" aria-label="${t} ${esc(p.name)} on Gumroad">${t}</a>`;
const cardBtn = p => p.buy ? buyLink(p, 'add', 'Buy') : `<a class="add" href="${L(p.id)}" aria-label="View ${esc(p.name)}">View</a>`;
const mainBtn = p => p.buy ? buyLink(p, 'btn', 'Buy now') : '<span class="soon">Coming soon</span>';
const card = p => `<li class="card"><div class="art"><a href="${L(p.id)}" tabindex="-1" aria-hidden="true">${cardArt(p)}</a>${tag(p)}${playBtn(p)}</div>
  <h3><a href="${L(p.id)}">${esc(p.name)}</a></h3><p class="meta">${p.type}, ${p.genre.toLowerCase()}</p>
  <div class="buy"><span class="price">${money(p.price)}</span>${cardBtn(p)}</div></li>`;
const courseRow = p => `<li class="course"><div class="art"><a href="${L(p.id)}" tabindex="-1" aria-hidden="true">${cover(p)}</a>${tag(p)}</div>
  <div><h3><a href="${L(p.id)}">${esc(p.name)}</a></h3><p>${esc(p.line)}</p><span class="meta">${p.lessons.length} lessons, ${p.length}. ${p.level}.</span></div>
  <div class="end"><span class="price">${money(p.price)}</span>${cardBtn(p)}</div></li>`;
const feature = p => `<div class="feat"><div class="art">${cover(p)}${tag(p)}</div><div><h3><a href="${L(p.id)}">${esc(p.name)}</a></h3><p>${esc(p.line)}</p>
  <ol>${p.lessons.map(([a, b]) => `<li><span>${esc(a)}</span><span class="meta">${b}</span></li>`).join('')}</ol>
  <div class="row"><span class="big">${money(p.price)}</span><a class="btn w" href="${L(p.id)}">See the course</a></div></div></div>`;
// One course gets the full feature. Two or more become a list.
const courseList = () => courses.length === 1 ? feature(courses[0]) : `<ul class="courses">${courses.map(courseRow).join('')}</ul>`;
const priceLine = b => `<div><span class="big">${money(b.price)}</span><span class="was">${money(worth(b))}</span><span class="save">Save ${money(worth(b) - b.price)}</span></div>`;
const itemList = b => `<ul>${b.items.map(i => `<li><a href="${L(i)}">${esc(by[i].name)}</a><span>${money(by[i].price)}</span></li>`).join('')}</ul>`;
const bundleBox = b => `<article class="bundle"><div class="art" style="${b.img ? 'aspect-ratio:16/9;align-self:center;background:#0B0C0D' : 'aspect-ratio:auto'}">${cover(b)}${tag(b)}</div>
  <div class="txt"><h3>${esc(b.name)}</h3><p>${esc(b.line)}</p>${itemList(b)}${priceLine(b)}${mainBtn(b)}</div></article>`;
const freeBand = h => `<section class="band red"><div class="free"><div><${h}>Get ${esc(free.name)}, a free starter pack</${h}>
  <p>${esc(free.line)}</p>
  <form id="freeForm" novalidate method="post" action="${esc(S.signup || '')}"><label for="email">Email address</label><input id="email" name="email_address" type="email" autocomplete="email" placeholder="you@example.com" required><button class="btn k">Send me the pack</button><label class="ok"><input id="consent" name="fields[marketing]" value="yes" type="checkbox"><span>Email me tutorials, new packs and offers. I can unsubscribe at any time.</span></label><p class="msg" id="freeMsg" role="status"></p></form></div>
  <div class="art">${cover(free)}${tag(free)}${playBtn(free)}</div></div></section>`;
const faqList = n => faq.slice(0, n).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
const grid = l => `<ul class="grid${l.length === 3 ? ' three' : ''}">${l.map(card).join('')}</ul>`;
const legal = (t, d, s) => [t, `<section class="band page"><div class="legal"><h1>${t}</h1><p>${d}</p>${preview ? '<p><b>Draft wording. Read and confirm it before launch.</b></p>' : ''}
    ${s.filter(Boolean).map(([h, p]) => `<h2>${h}</h2><p>${esc(p)}</p>`).join('')}</div></section>`, d];
const lessonsBand = `<section class="band mist"><div class="lessons"><div><h2>Learn for free first</h2><p style="margin-top:12px;max-width:56ch">Production walkthroughs are on YouTube. Follow a few before you decide what to buy.</p></div><a class="btn" href="${S.youtube}">Open the YouTube channel</a></div></section>`;
const labels = `<section class="band labels"><h2>Music released on</h2><ul>${S.labels.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>`;
const maker = (h, photo) => `<section class="maker${photo ? '' : ' plain'}">${photo ? `<img src="${A}img/booth.jpg" alt="${esc(S.artist)} playing a DJ set">` : ''}<div class="band"><${h}>Made by ${esc(S.artist)}</${h}>
  <p>${esc(S.artist)} is a Toronto-based producer, DJ and sound designer working in melodic techno and progressive house, with releases on the labels below.</p>
  <div class="row"><a class="btn w" href="${S.spotifyPlaylist}">Listen on Spotify</a></div></div></section>
  ${labels}`;

// Home page: who Rudra is, laid out like the top of his Spotify playlist.
const thisIs = `<section class="thisis"><div class="band"><a class="cover" href="${S.spotifyPlaylist}" tabindex="-1" aria-hidden="true"><img src="${A}img/rudra-spotify.jpg" alt="" width="840" height="840" loading="lazy"></a>
  <div><p class="kick">Playlist on Spotify</p><h2>This is ${esc(S.artist)}</h2>
  <p>${esc(S.artist)} is a Toronto-based producer, DJ and sound designer working in melodic techno and progressive house, with releases on the labels below.</p>
  <a class="btn w" href="${S.spotifyPlaylist}">${ICON.play}Listen on Spotify</a></div></div></section>`;

/* ---------- views ---------- */
const views = {
  home: () => { const f = featured, both = has.packs && has.courses; return ['', `
    ${f ? `<section class="hero pack"><div class="herogrid"><div class="herotext"><p class="kick">Latest ${f.type.toLowerCase()}</p><h1>${esc(f.name)}</h1>
      <p>${esc(f.line)}</p><span class="big">${money(f.price)}</span>
      <div class="row">${mainBtn(f)}<a class="btn o" href="${L(f.id)}${f.lab ? '#try' : ''}">${f.lab ? 'Try the sounds' : 'View pack'}</a></div></div>
      <a class="heroart" href="${L(f.id)}"><img src="${A}${f.img}" alt="${esc(f.name)} artwork" width="600" height="600" fetchpriority="high"></a></div>
      <div class="audition">${playBtn(f)}<div><b><a href="${L(f.id)}">${esc(f.name)}</a></b><small>Demo, ${f.bpm} BPM</small></div><div class="demo">${wave(f)}${f.loops ? `<div class="parts" role="group" aria-label="Basslines in this demo">${f.loops.map((n, i) => `<button type="button" data-part="${i}" data-of="${f.id}" aria-label="Play the demo from ${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}</div></div></section>`
    : `<section class="hero"><div class="herotext"><h1>${esc(headline)}</h1><p>Made by ${esc(S.artist)}.</p><div class="row"><a class="btn w" href="${L('packs')}">Browse templates</a></div></div></section>`}
    <section class="band"><div class="sechead"><div><h2>${f && has.templates ? 'Ableton templates' : packsName}</h2><p>Full Ableton Live 12 projects to open, take apart and learn from.</p></div><a class="more" href="${L('packs')}">See all</a></div>
      ${grid(packs.filter(p => p !== f).slice(0, 4))}</section>
    ${has.courses ? `<section class="band dark"><div class="sechead"><div><h2>Learn by finishing a track</h2><p>Follow one track from first kick to final master, and keep the project file.</p></div></div>${courseList()}</section>` : ''}
    ${has.bundles ? `<section class="band mist"><div class="sechead"><div><h2>${bundles[0].items.some(i => by[i].type === 'Course') ? 'Get the course with its sounds' : 'Save with a bundle'}</h2><p>Bundles cost less than buying each part.</p></div><a class="more" href="${L('bundles')}">See all bundles</a></div>${bundleBox(bundles[0])}</section>` : ''}
    ${has.free ? freeBand('h2') : ''}${thisIs}${labels}${has.free ? '' : lessonsBand}
    <section class="band"><div class="faq"><div><h2>Before you buy</h2><p style="margin-top:14px"><a class="more" href="${L('help')}">All questions and contact</a></p></div><div>${faqList(4)}</div></div></section>`,
    `${headline}, made by ${S.artist}.`]; },
  packs: () => ['Packs', `<section class="band page"><h1>${packsName}</h1><p>${has.packs ? 'Sounds for your own tracks, and full Ableton projects to learn from.' : 'Full Ableton Live 12 projects to open, take apart and learn from.'}</p>
    <div class="tools"><label>Search<input id="q" type="search" placeholder="Name, genre or plugin"></label>
    <label>Genre<select id="genre"><option value="">All genres</option>${[...new Set(packs.map(p => p.genre))].map(g => `<option>${g}</option>`).join('')}</select></label>
    <label>Sort by<select id="sort"><option value="">Featured</option><option value="lo">Price, low to high</option><option value="hi">Price, high to low</option><option value="az">Name, A to Z</option></select></label></div>
    ${types.length > 1 ? `<div class="chips" id="chips" role="group" aria-label="Product type">${types.map(t => `<button type="button" data-type="${t}" aria-pressed="${t === 'All'}">${{ 'Sample pack': 'Sample packs', Template: 'Templates' }[t] || t}</button>`).join('')}</div>` : ''}
    <ul class="grid${packs.length === 3 ? ' three' : ''}" id="results">${packs.map(card).join('')}</ul><p class="none" id="none" hidden>Nothing matches. <button class="add" type="button" id="reset">Clear filters</button></p></section>`, `${packsName} for ${genres}, with prices and system requirements.`],
  courses: () => ['Courses', `<section class="band dark page"><h1>Courses</h1><p>Video lessons in Ableton Live, with the project files to follow along.</p><div style="margin-top:36px">${courseList()}</div></section>
    ${courseBundles.length ? `<section class="band mist"><div class="sechead"><h2>Add the matching sounds</h2></div>${courseBundles.map(bundleBox).join('')}</section>` : ''}`, 'Video courses in Ableton Live, with the project files to follow along.'],
  bundles: () => ['Bundles', `<section class="band mist page"><h1>Bundles</h1><p>Pay less than buying each part.</p><div style="margin-top:36px">${bundles.map(bundleBox).join('')}</div></section>`, 'Packs, templates and courses together for less than buying each part.'],
  'free-pack': () => ['Free pack', freeBand('h1'), free ? free.line : ''],
  about: () => ['About', maker('h1', true) + lessonsBand, `${S.artist} is a Toronto-based producer, DJ and sound designer working in melodic techno and progressive house.`],
  help: () => ['Help', `<section class="band page"><div class="faq"><div><h1>Help</h1><p>Email <a href="mailto:${S.email}">${S.email}</a></p><p style="margin-top:12px"><a class="more" href="${L('licence')}">Read the licence</a>${has.policies ? `<br><a class="more" href="${L('refunds')}">Read the refund policy</a>` : ''}</p></div><div>${faqList()}</div></div></section>`, 'Answers about downloads, licences, software and refunds, and how to get in touch.'],
  licence: () => legal('Licence', 'What you may do with the files you buy.', [
    has.packs && ['Sample packs and presets', 'You may use the sounds in your own commercial music without paying royalties. You may not resell, share or repackage them as sounds, or use them in another sample library.'],
    ['Ableton templates', 'Templates are for learning. You may study them, change them and reuse the techniques. You may not publish the template track, upload it to streaming services or submit it to labels.'],
    has.courses && ['Courses', 'One purchase covers one person. You may not share your access or repost the lessons.'],
    ['Artist names', 'Some products describe a style by naming an artist. Those artists have not made, approved or endorsed these products.']]),
  refunds: () => legal('Refunds', 'When and how we refund an order.', [
    ['Broken or wrong files', `If a file is broken or does not match its description, email ${S.email} with your order number. We will fix it or refund you.`],
    ['Changed your mind', 'Digital files cannot be returned, so we do not refund an order once the files have been downloaded. Check the software and plugin list on the product page before you buy.'],
    has.courses && ['Courses', S.courseRefundDays ? `You can get a refund within ${S.courseRefundDays} days of buying a course.` : 'The refund window for courses is still to be decided.'],
    ['Your legal rights', 'Nothing here limits any refund or consumer right you have by law.']]),
  privacy: () => legal('Privacy', 'What information we collect and why.', [
    ['When you visit', 'This site sets no cookies and uses no advertising or analytics trackers. The company that hosts the site may keep standard server logs, such as IP addresses, for security.'],
    ['When you buy', 'Checkout happens on Gumroad. Gumroad collects your payment details and we never see your card number. We receive your email address and order details so we can deliver and support your purchase.'],
    has.free && ['When you sign up', `We store your email address with ${S.emailService} to send the free pack. We send tutorials and offers only if you tick the box, and every email has an unsubscribe link.`],
    ['When you email us', 'We keep your message for as long as we need it to help you.'],
    ['Your choices', `Email ${S.email} to see, correct or delete the information we hold about you. We do not sell personal information.`]]),
  terms: () => legal('Terms', 'The rules for using this site and buying from it.', [
    ['Who we are', `This site is run by ${S.business || S.artist}${S.address ? ', ' + S.address : ' in Toronto, Canada'}. Email ${S.email} with any question.`],
    ['Buying', 'Prices are in Canadian dollars unless Gumroad shows another currency at checkout. Gumroad processes the payment, and its terms also apply. Taxes may be added at checkout.'],
    ['Using the files', 'What you may do with each file is set out on the licence page. You are buying permission to use the files, not ownership of them.'],
    ['What we do not promise', 'You need the software listed on each product page. We cannot promise a file will work with software versions released later, or that using it will bring a particular result.'],
    ['Law', 'These terms follow the laws of Ontario, Canada, without limiting the consumer rights you have where you live.']]),
  'not-found': () => ['Page not found', `<section class="band page"><h1>This page is not here</h1><p>The link may be old or mistyped.</p><p style="margin-top:24px"><a class="btn" href="${L('home')}">Go to the home page</a></p></section>`],
};
const versions = p => p.versions ? `<fieldset class="vers" id="vers"><legend>Choose a version</legend>${p.versions.map(v => `<label><input type="radio" name="v" value="${v.price}" data-buy="${v.buy || ''}"${v.price === p.price ? ' checked' : ''}><span><b>${esc(v.name)}</b><small>${esc(v.what)}</small></span><b>${money(v.price)}</b></label>`).join('')}</fieldset>` : '';
const details = p => `<div class="sub"><h2>What you get</h2>${p.items ? itemList(p) : `<ul>${p.inside.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`}</div>
    ${p.needs ? `<div class="sub"><h2>What you need</h2><p>${esc(p.needs)}</p></div>` : ''}`;
// A pack with the groove lab: artwork, price and Buy on the left, the play area on the right.
const labBox = LAB.slice(LAB.indexOf('<div class="lab"'), LAB.lastIndexOf('</div>', LAB.lastIndexOf('</section>') - 1));
const labProduct = p => `<section class="gl labprod"><div class="wrap">
  <p class="crumb"><a href="${L('packs')}">Back to packs</a></p>
  <div class="cols"><div class="info"><div class="art">${cover(p)}</div>
    <h1>${esc(p.name)}</h1><p class="meta">${p.type}, ${p.genre.toLowerCase()}</p>
    <span class="big" id="price">${money(p.price)}</span><div id="buyBox">${mainBtn(p)}</div>
    <p class="note">${p.buy ? 'Secure checkout and instant download on Gumroad.' : 'Not on sale yet.'}</p></div>
  <div class="try" id="try"><h2>Explore the sounds before you buy</h2>
  ${labBox}</div></div></div></section>`;
const product = p => { const type = p.type, rel = ['Free pack', 'Bundle'].includes(p.type) ? [] : [by[p.pair], ...P.filter(o => o !== p && o !== by[p.pair] && o.genre === p.genre && o.img && o !== free), ...packs.filter(o => o !== p && o.genre !== p.genre)].filter(Boolean).filter((o, i, l) => l.indexOf(o) === i).slice(0, p.pair && by[p.pair] ? 4 : 3); return [p.name, `${p.lab ? labProduct(p) : `<section class="band page">
  <p class="crumb"><a href="${L(type === 'Course' ? 'courses' : type === 'Bundle' ? 'bundles' : 'packs')}">Back to ${type === 'Course' ? 'courses' : type === 'Bundle' ? 'bundles' : has.packs ? 'packs' : 'templates'}</a></p>
  <div class="prod"><div><div class="art"${p.items ? ' style="aspect-ratio:' + (p.img ? '16/9' : '3/2') + '"' : p.wide ? ' style="aspect-ratio:16/9"' : ''}>${cover(p)}</div>
    ${p.audio ? `<div class="listen">${playBtn(p)}${wave(p)}</div>` : ''}</div>
  <div><h1>${esc(p.name)}</h1><p class="meta" style="margin-top:10px">${type}, ${p.genre.toLowerCase()}${tag(p, 1)}</p><p class="lead">${esc(p.line)}</p>
    ${p.items ? priceLine(p) + '<br>' : `<span class="big" id="price">${money(p.price)}</span>${versions(p)}`}
    <div id="buyBox">${mainBtn(p)}</div><p class="note">${p.buy ? 'Secure checkout and instant download on Gumroad.' + (type === 'Template' ? ' For learning, not for release.' : '') : 'Not on sale yet.' + (has.free ? ` <a href="${L('free-pack')}">Get the free pack</a> and hear when it is out.` : '')}</p>
    ${p.bpm || p.length ? `<dl class="specs">${[['Preview tempo', p.bpm && p.bpm + ' BPM'], ['Preview key', p.key], ['Length', p.length], ['Level', p.level]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
    ${p.lessons ? `<div class="sub"><h2>Lessons</h2><ol>${p.lessons.map(([a, b]) => `<li><span>${esc(a)}</span><span class="meta">${b}</span></li>`).join('')}</ol></div>` : ''}
    ${details(p)}</div></div></section>`}
  ${p.lab ? `<section class="band"><div class="twocol">${details(p)}</div></section>` : ''}
  ${rel.length ? `<section class="band mist"><div class="sechead"><h2>Goes well with</h2></div>${grid(rel)}</section>` : ''}`, p.line]; };

/* ---------- header and footer, shared by every page ---------- */
const logo = S.logo.map(l => `<span>${esc(l)}</span>`).join('');
const top = id => `<a class="skip" href="#main">Skip to content</a>
${preview ? '<p class="notice"><b>Preview.</b> Items tagged Placeholder do not exist yet, and visitors will not see them. The three Ableton templates are your real products.</p>' : ''}
<header class="top"><a class="mark" href="${L('home')}" tabindex="-1" aria-hidden="true"><img src="${A}img/logo-rks.svg?v=2" alt="" width="72" height="72"></a>
  <a class="logo" href="${L('home')}" aria-label="${esc(S.name)}, home">${logo}</a>
  <div class="topend"><nav id="nav" aria-label="Main">${nav.map(([i, t]) => `<a href="${i === 'about' ? S.artistSite : L(i)}" data-nav="${i}"${section(id) === i ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="btn cta" href="${L(has.free ? 'free-pack' : 'packs')}">${has.free ? 'Get the free pack' : has.packs ? 'Browse packs' : 'Browse templates'}</a>
  <button class="menubtn" id="menuBtn" type="button" aria-expanded="false" aria-controls="nav">Menu</button></div></header>`;
const column = (h, l) => `<div><h3>${h}</h3><ul>${l.filter(Boolean).map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>`;
const bottom = `<footer id="foot"><div><a class="logo" href="${L('home')}">${logo}</a><p style="margin-top:14px;max-width:34ch;color:#c9c0c1">${esc(headline)}.</p></div>
  ${column('Shop', [[packsName, L('packs')], has.courses && ['Courses', L('courses')], has.bundles && ['Bundles', L('bundles')], has.free && ['Free pack', L('free-pack')]])}
  ${column('Support', [['Help', L('help')], ['Licence', L('licence')], has.policies && ['Refunds', L('refunds')], ['Privacy', L('privacy')], has.policies && ['Terms', L('terms')], ['Artist', S.artistSite]])}
  ${column('Follow', [['YouTube', S.youtube], ['Instagram', S.instagram], ['SoundCloud', S.soundcloud], ['Spotify', S.spotify]])}
  <small>© ${new Date().getFullYear()} ${esc(S.name)}</small></footer>
<div class="player" id="player" hidden role="region" aria-label="Audio preview"><button class="pp" id="pPlay" type="button" aria-label="Play">${ICON.play}</button><a id="pName" href="${L('home')}"></a>
  <div class="wave" id="pWave" role="slider" tabindex="0" aria-label="Position in preview" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div><span id="pTime">0:00</span><button class="x" id="pClose" type="button" aria-label="Close player">×</button></div>
<p class="sr" id="live" role="status"></p>`;

const pages = ['home', 'packs', has.courses && 'courses', has.bundles && 'bundles', has.free && 'free-pack', 'about', 'help', 'licence', has.policies && 'refunds', 'privacy', has.policies && 'terms', ...P.filter(p => p !== free).map(p => p.id)].filter(Boolean);
// Returns { title, html, description } for one page id.
const page = id => { const [title, html, description] = !pages.includes(id) && id !== 'not-found' ? views['not-found']() : by[id] ? product(by[id]) : views[id](); return { title: title ? `${title} | ${S.name}` : `${S.name} | ${headline}`, html, description }; };
return { S, P, by, packs, free, has, pages, page, top, bottom, nav, section, card, buyLink, money, esc, ICON, headline };
};
