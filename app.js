{
const STATIC = document.body.dataset.page !== undefined, A = STATIC ? '/' : '';
const link = id => STATIC ? window.PAGE_LINK(id) : '#' + id;
const site = makeSite({ SITE, PRODUCTS, FAQ, PEAKS, link, assets: A, preview: !STATIC });
const { S, by, packs, free, card, buyLink, money, ICON } = site;
const $ = id => document.getElementById(id);
const say = t => { $('live').textContent = ''; setTimeout(() => $('live').textContent = t, 50); };
if (!STATIC) document.body.insertAdjacentHTML('afterbegin', site.top('home')), $('main').insertAdjacentHTML('afterend', site.bottom);

/* ---------- catalogue filters ---------- */
const F = { q: '', genre: '', sort: '', type: 'All' };
function results() {
  const q = F.q.trim().toLowerCase();
  const r = packs.filter(p => (F.type === 'All' || p.type === F.type) && (!F.genre || p.genre === F.genre) && (!q || [p.name, p.type, p.genre, p.line, p.needs].join(' ').toLowerCase().includes(q)));
  if (F.sort === 'lo') r.sort((a, b) => a.price - b.price);
  if (F.sort === 'hi') r.sort((a, b) => b.price - a.price);
  if (F.sort === 'az') r.sort((a, b) => a.name.localeCompare(b.name));
  $('results').innerHTML = r.map(card).join(''); $('none').hidden = !!r.length;
  document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', b.dataset.type === F.type));
  paint();
}

/* ---------- pages ---------- */
// The real site has one file per page. The preview draws pages here from the address after the # sign.
let email = '';
const ready = id => { if (id === 'packs') { $('q').value = F.q; $('genre').value = F.genre; $('sort').value = F.sort; results(); } if ($('email') && email) $('email').value = email; paint(); };
function route(first) {
  const id = location.hash.slice(1) || 'home'; if (id === 'main') return;
  const real = id === free?.id ? 'free-pack' : id, p = site.page(real);
  $('main').innerHTML = p.html; document.title = p.title;
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === site.section(real) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  closeMenu(); ready(real);
  if (!first) { scrollTo(0, 0); $('main').focus({ preventScroll: true }); }
}

/* ---------- audio preview ---------- */
const au = new Audio(); let cur = null;
function paint() {
  const on = !au.paused, f = au.duration ? au.currentTime / au.duration : 0;
  document.querySelectorAll('[data-play]').forEach(b => { const a = on && b.dataset.play === cur; if (b.dataset.on !== String(a)) { b.dataset.on = a; b.innerHTML = a ? ICON.pause : ICON.play; b.setAttribute('aria-label', `${a ? 'Pause' : 'Play'} ${by[b.dataset.play].name} preview`); } });
  document.querySelectorAll('.wave').forEach(w => { const mine = w.id === 'pWave' || w.dataset.wave === cur, n = w.children.length; [...w.children].forEach((b, i) => b.classList.toggle('on', mine && i / n < f)); });
  document.querySelectorAll('[data-part]').forEach(b => { const n = b.parentNode.children.length; b.classList.toggle('on', b.dataset.of === cur && (on || f > 0) && Math.min(n - 1, Math.floor(f * n)) === +b.dataset.part); });
  if (!cur) return;
  $('pPlay').innerHTML = on ? ICON.pause : ICON.play; $('pPlay').setAttribute('aria-label', on ? 'Pause' : 'Play');
  const s = Math.floor(au.currentTime); $('pTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('pWave').setAttribute('aria-valuenow', Math.round(f * 100));
}
function play(id) {
  if (cur === id) { au.paused ? start() : au.pause(); return; }
  cur = id; const p = by[id]; au.src = `${A}audio/${p.audio}.mp3`;
  $('player').hidden = false; $('pName').textContent = p.name; $('pName').href = link(id);
  $('pWave').innerHTML = PEAKS[p.audio].map(h => `<i style="height:${Math.max(6, h)}%"></i>`).join(''); start();
}
addEventListener('lab-play', () => au.pause());
function start() { dispatchEvent(new Event('demo-play')); au.play().catch(e => { if (e.name !== 'AbortError') say('This preview could not play.'); }); }
function playPart(id, i, n) {
  const go = () => { seek(i / n + .0005); if (au.paused) start(); };
  if (cur !== id) play(id);
  au.readyState ? go() : au.addEventListener('loadedmetadata', go, { once: true });
}
function seek(f) { if (au.duration) { au.currentTime = Math.max(0, Math.min(.999, f)) * au.duration; paint(); } }
for (const e of ['play', 'pause', 'timeupdate', 'ended']) au.addEventListener(e, paint);

/* ---------- events ---------- */
const closeMenu = () => { $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); };
document.addEventListener('click', e => {
  const t = e.target.closest('[data-part],[data-play],[data-type],[data-wave],#reset,#nav a'); if (!t) return;
  const d = t.dataset;
  if (d.part) playPart(d.of, +d.part, t.parentNode.children.length);
  else if (d.play) play(d.play);
  else if (d.type) { F.type = d.type; results(); }
  else if (d.wave) { const r = t.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (cur !== d.wave) play(d.wave); else seek(f); }
  else if (t.id === 'reset') { Object.assign(F, { q: '', genre: '', sort: '', type: 'All' }); $('q').value = $('genre').value = $('sort').value = ''; results(); $('q').focus(); }
  else closeMenu();
});
document.addEventListener('input', e => { if (['q', 'genre', 'sort'].includes(e.target.id)) { F[e.target.id] = e.target.value; results(); } if (e.target.id === 'email') email = e.target.value;
  if (e.target.name === 'v') { $('price').textContent = money(+e.target.value); const u = e.target.dataset.buy; if (u) $('buyBox').innerHTML = buyLink({ name: document.querySelector('h1').textContent, buy: u }, 'btn', 'Buy now'); } });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'freeForm') return; e.preventDefault();
  const form = e.target, i = $('email'), msg = $('freeMsg'), btn = form.querySelector('button');
  if (!i.value || !i.checkValidity()) { msg.textContent = 'Enter a full email address, such as you@example.com.'; i.focus(); return; }
  if (!S.signup) { msg.textContent = 'Sign-up is not connected yet, so nothing was sent.'; return; }
  btn.disabled = true; msg.textContent = 'Sending…';
  try {
    const r = await fetch(S.signup, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    const d = await r.json().catch(() => ({})); if (!r.ok || d.status === 'failed') throw new Error('refused');
    form.reset(); email = ''; msg.textContent = 'Check your email. Your download link is on its way.';
  } catch (err) { msg.textContent = `That did not go through. Try again, or email ${S.email}.`; }
  btn.disabled = false;
});
$('menuBtn').addEventListener('click', () => $('menuBtn').setAttribute('aria-expanded', $('nav').classList.toggle('open')));
$('pPlay').addEventListener('click', () => play(cur));
$('pClose').addEventListener('click', () => { au.pause(); au.currentTime = 0; $('player').hidden = true; cur = null; paint(); $('main').focus({ preventScroll: true }); });
$('pWave').addEventListener('click', e => { const r = $('pWave').getBoundingClientRect(); seek((e.clientX - r.left) / r.width); });
$('pWave').addEventListener('keydown', e => { const s = { ArrowRight: 2, ArrowLeft: -2 }[e.key]; if (s && au.duration) { e.preventDefault(); seek((au.currentTime + s) / au.duration); } });

/* ---------- start ---------- */
const boot = d => { Object.assign(F, d.F || {}); email = d.email || ''; if (STATIC) ready(document.body.dataset.page); else { route(true); addEventListener('hashchange', () => route()); } };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ F, email }));
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
