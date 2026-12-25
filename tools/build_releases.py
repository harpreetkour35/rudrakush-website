"""Builds one page per song at releases/<slug>/index.html from releases.js.

Run from the repository folder:  python3 tools/build_releases.py
Edit releases.js (song links, covers, dates), then run this again.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://rudrakush.com"

src = open(os.path.join(ROOT, "releases.js"), encoding="utf-8").read()
releases = json.loads(re.search(r"window\.RELEASES\s*=\s*(\[.*?\]);", src, re.S).group(1))
artist = json.loads(re.search(r"window\.ARTIST_LINKS\s*=\s*(\{.*?\});", src, re.S).group(1))

# Platform order on the page: key, name, verb for a song link
PLATFORMS = [
    ("spotify", "Spotify", "Play"),
    ("apple", "Apple Music", "Play"),
    ("beatport", "Beatport", "Buy"),
    ("soundcloud", "SoundCloud", "Play"),
    ("youtube", "YouTube", "Watch"),
    ("deezer", "Deezer", "Play"),
    ("tidal", "TIDAL", "Play"),
    ("amazon", "Amazon Music", "Play"),
]

ICONS = {
    "spotify": '<circle cx="12" cy="12" r="9.5"/><path d="M7 9.4c3.4-1 7.2-.7 10.2.9M7.6 12.6c2.8-.8 5.8-.5 8.3.8M8.2 15.6c2.1-.5 4.3-.3 6.2.6"/>',
    "apple": '<path d="M9 18V6.5l10-2v11"/><circle cx="6.6" cy="18" r="2.4"/><circle cx="16.6" cy="15.5" r="2.4"/>',
    "beatport": '<circle cx="12" cy="12" r="9.5"/><path d="M9 6.5v7.8"/><circle cx="12.3" cy="14.4" r="3.3"/>',
    "soundcloud": '<path d="M9 17.5h9a3.5 3.5 0 0 0 .4-7A5.5 5.5 0 0 0 9 8.6z"/><path d="M6.5 10.5v7M4 12.5v5M1.8 14.5v3"/>',
    "youtube": '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" stroke="none"/>',
    "deezer": '<path d="M3 17h3M8 17h3M13 17h3M18 17h3M8 13.5h3M13 13.5h3M18 13.5h3M13 10h3M18 10h3M18 6.5h3"/>',
    "tidal": '<path d="M4 9l4-4 4 4-4 4zM12 9l4-4 4 4-4 4zM8 13l4-4 4 4-4 4z"/>',
    "amazon": '<path d="M4 15.5c4.5 3 11.5 3 16 0M17 14.5l3 1-1 3"/><path d="M8 11.5a4 4 0 1 0 8 0 4 4 0 1 0-8 0"/>',
}
ARROW = '<path d="M5 12h14M13 6l6 6-6 6"/>'


def e(s):
    return html.escape(str(s or ""), quote=True)


def icon(paths, cls="ic"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{paths}</svg>'


def plat_links(r):
    out = []
    for key, name, verb in PLATFORMS:
        own = (r.get("links") or {}).get(key, "")
        url = own or artist.get(key, "")
        if not url:
            continue
        tip = f"{verb} on {name}" if own else f"Rudra Kush on {name}"
        out.append(f'<a class="pl{"" if own else " soft"}" href="{e(url)}" target="_blank" rel="noopener" title="{e(tip)}" aria-label="{e(tip)}">{icon(ICONS[key])}<span>{name}</span></a>')
    return "".join(out)


def meta_line(r):
    return " · ".join(x for x in [r.get("type"), r.get("recordLabel"), r.get("date")] if x)


def page(r, all_rel):
    title = e(r["title"])
    img = e(r.get("image"))
    url = f"{SITE}/releases/{r['slug']}/"
    items = "".join(
        f'<a class="it{" on" if o["slug"] == r["slug"] else ""}" href="../{e(o["slug"])}/" data-slug="{e(o["slug"])}">'
        f'<span class="th"><img src="{e(o.get("thumb") or o.get("image"))}" alt="" loading="lazy" onerror="this.remove()"></span>'
        f'<span class="tx"><b>{e(o["title"])}</b><small>{e(" · ".join(x for x in [o.get("recordLabel"), o.get("date")] if x))}</small></span>'
        f'<span class="pp"><span class="np">Now playing</span><span class="go">Play</span></span></a>'
        for o in all_rel
    )
    data = json.dumps([{**o, "meta": meta_line(o), "plats": plat_links(o)} for o in all_rel], ensure_ascii=False).replace("</", "<\\/")
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Rudra Kush</title>
<meta name="description" content="Listen to {title} by Rudra Kush, plus every Rudra Kush release, on Spotify, Apple Music, Beatport, SoundCloud and more.">
<meta property="og:type" content="music.song">
<meta property="og:title" content="{title} · Rudra Kush">
<meta property="og:description" content="Listen now on your favourite platform.">
<meta property="og:image" content="{img}">
<meta property="og:url" content="{e(url)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{e(url)}">
<link rel="icon" href="../../favicon.ico?v=parrot" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="../../icons/favicon-32.png?v=parrot">
<link rel="icon" type="image/png" sizes="192x192" href="../../icons/icon-192.png?v=parrot">
<link rel="apple-touch-icon" href="../../icons/apple-touch-icon.png?v=parrot">
<meta name="theme-color" content="#0f0e0c">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;800&family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
<style>
@font-face{{font-family:'Unbounded';src:url('../../fonts/unbounded.woff2') format('woff2');font-weight:200 900;font-display:swap}}

:root{{color-scheme:dark;--bg:#0f0e0c;--card:#171512;--line:#26221d;--ink:#f2eee6;--dim:#a59d92;--red:#b3121f;--orange:#e0453b;--on:#ffffff;--head:'Unbounded','Arial Black',sans-serif}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Inter',system-ui,sans-serif;min-height:100vh;overflow-x:clip}}
a{{color:inherit}}
a:focus-visible,button:focus-visible{{outline:2px solid var(--orange);outline-offset:3px}}
.bg{{position:fixed;inset:-40px;z-index:-1;background:radial-gradient(circle at 30% 0,#3a1610,transparent 60%),var(--bg)}}
.bg img{{width:100%;height:100%;object-fit:cover;filter:blur(60px) saturate(1.3);opacity:.35;transform:scale(1.15)}}
.bg::after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,14,12,.3),rgba(15,14,12,.85) 65%,#0f0e0c)}}
nav{{max-width:1240px;margin:0 auto;padding:18px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px}}
.logo{{font-family:var(--head);font-size:22px;letter-spacing:1px;text-decoration:none}}
.back{{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--dim);text-decoration:none;font-weight:600;font-size:14px;letter-spacing:.12em;text-transform:uppercase}}
.back:hover{{color:var(--red)}}
.back svg{{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transform:rotate(180deg)}}
main{{max-width:1240px;margin:0 auto;padding:16px 20px 64px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:64px;align-items:start}}
.cover{{aspect-ratio:1;max-width:460px;border-radius:8px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#e0453b,#b3121f 40%,#120605 78%);box-shadow:0 30px 80px rgba(179,18,31,.22),0 10px 30px rgba(0,0,0,.6)}}
.cover img{{width:100%;height:100%;object-fit:cover;display:block}}
.tag{{display:block;margin-top:26px;color:var(--red);font-weight:800;font-size:13px;letter-spacing:.14em;text-transform:uppercase}}
h1{{margin:6px 0 6px;font-family:var(--head);font-weight:800;text-transform:uppercase;font-size:clamp(28px,6.4vw,64px);line-height:1.02;overflow-wrap:anywhere}}
.meta{{color:var(--dim);font-size:14px;letter-spacing:.14em;text-transform:uppercase;margin:0}}
.note{{color:var(--dim);font-size:15px;margin:4px 0 0}}
.player{{margin:22px 0 0;max-width:560px;min-height:152px;border-radius:12px;overflow:hidden;background:var(--card)}}
.player iframe{{display:block;width:100%;height:152px;border:0}}
.plats{{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}}
.pl{{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px 0 12px;border:1px solid #2e2723;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;color:var(--ink);background:rgba(16,16,16,.7);transition:border-color .2s,color .2s,transform .2s}}
.pl:hover{{border-color:var(--red);color:var(--red);transform:translateY(-2px)}}
.pl.soft{{color:var(--dim)}}
.ic{{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}}
.list h2{{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 14px;font-family:var(--head);font-weight:800;text-transform:uppercase;font-size:clamp(22px,3vw,34px);line-height:1}}
.list h2 small{{font-family:Roboto,Inter,sans-serif;font-size:13px;letter-spacing:.16em;color:var(--dim)}}
.its{{border-top:1px solid var(--line)}}
.it{{position:relative;display:flex;align-items:center;gap:16px;padding:12px 14px 12px 10px;border-bottom:1px solid var(--line);text-decoration:none;transition:background .25s,transform .3s cubic-bezier(.2,1.2,.4,1),box-shadow .3s}}
.it::before{{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--red);transform:scaleY(0);transition:transform .3s ease}}
.it:hover,.it:focus-visible{{background:rgba(179,18,31,.14);transform:translateX(6px);box-shadow:0 10px 28px rgba(0,0,0,.45),0 0 0 1px rgba(179,18,31,.35)}}
.it:hover::before,.it:focus-visible::before,.it.on::before{{transform:scaleY(1)}}
.it.on{{background:rgba(179,18,31,.12)}}
.th{{position:relative;width:64px;height:64px;flex:none;border-radius:4px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#e0453b,#b3121f 40%,#120605 78%);transition:box-shadow .3s}}
.th img{{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease,filter .3s}}
.th::after{{content:"";position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:var(--red) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8 5v14l11-7z' fill='%23070707'/%3E%3C/svg%3E") 55% 50%/16px no-repeat;opacity:0;transform:scale(.5);transition:opacity .25s,transform .3s cubic-bezier(.2,1.4,.4,1)}}
.it:hover .th,.it:focus-visible .th{{box-shadow:0 0 0 2px var(--red),0 6px 18px rgba(179,18,31,.3)}}
.it:hover .th img,.it:focus-visible .th img{{transform:scale(1.1);filter:brightness(.6)}}
.it:hover .th::after,.it:focus-visible .th::after{{opacity:1;transform:scale(1);animation:pulse 1.6s ease-out .3s infinite}}
@keyframes pulse{{0%{{box-shadow:0 0 0 0 rgba(179,18,31,.55)}}100%{{box-shadow:0 0 0 12px rgba(179,18,31,0)}}}}
.tx{{flex:1;display:flex;flex-direction:column;line-height:1.3}}
.tx b{{font-size:17px;font-weight:700;transition:color .25s}}
.it:hover .tx b,.it:focus-visible .tx b{{color:var(--red)}}
.tx small{{color:var(--dim);font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin-top:4px}}
.pp{{flex:none;font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--dim)}}
.go{{display:inline-block;transition:color .25s,transform .25s}}
.it:hover .go,.it:focus-visible .go{{color:var(--red);transform:translateX(-4px)}}
.np{{display:none;color:var(--red)}}
.it.on .np{{display:inline}}.it.on .go{{display:none}}
footer{{text-align:center;color:var(--dim);font-size:13px;padding:0 20px 32px}}
@media(max-width:900px){{main{{grid-template-columns:1fr;gap:44px}}.cover{{max-width:420px}}}}
@media(max-width:480px){{.pp{{display:none}}.th{{width:56px;height:56px}}}}
@media (prefers-reduced-motion:reduce){{*{{transition:none!important;animation:none!important}}.it:hover,.it:focus-visible{{transform:none}}}}
</style>
</head>
<body>
<div class="bg" aria-hidden="true"><img id="bgImg" src="{img}" alt="" onerror="this.remove()"></div>
<nav>
  <a class="logo" href="../../artist/">RUDRA KUSH</a>
  <a class="back" href="../../artist/#releases">{icon(ARROW, '')}Back to site</a>
</nav>
<main>
  <div class="now">
    <div class="cover"><img id="cov" src="{img}" alt="{title} cover art" onerror="this.remove()"></div>
    <span class="tag" id="tag">{e(r.get('label'))}</span>
    <h1 id="ttl">{title}</h1>
    <p class="meta" id="meta">{e(meta_line(r))}</p>
    <p class="note" id="note"{'' if r.get('note') else ' hidden'}>{e(r.get('note'))}</p>
    <div class="player"><div id="sp"><iframe src="https://open.spotify.com/embed/{e(r['spotify'])}?utm_source=generator&amp;theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="Play {title} on Spotify"></iframe></div></div>
    <div class="plats" id="plats">{plat_links(r)}</div>
  </div>
  <aside class="list">
    <h2>All releases <small>{len(all_rel)} releases</small></h2>
    <div class="its" id="its">{items}</div>
  </aside>
</main>
<footer>© <span id="yr"></span> Rudra Kush · <a href="../../artist/">rudrakush.com</a></footer>
<script>
{{
const REL = {data};
const $ = id => document.getElementById(id);
const uri = r => 'spotify:' + r.spotify.replace('/', ':');
let cur = {json.dumps(r['slug'])}, ctl = null;
$('yr').textContent = new Date().getFullYear();
// Spotify player: once its script is ready, picking a song in the list plays it right here
window.onSpotifyIframeApiReady = api => {{
  api.createController($('sp'), {{ uri: uri(REL.find(x => x.slug === cur)), width: '100%', height: 152 }}, c => {{ ctl = c; }});
}};
const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.body.appendChild(s);
function show(slug, push) {{
  const r = REL.find(x => x.slug === slug); if (!r) return;
  cur = slug;
  for (const id of ['cov', 'bgImg']) {{ const im = $(id); if (im) im.src = r.image; }}
  if ($('cov')) $('cov').alt = r.title + ' cover art';
  $('tag').textContent = r.label; $('ttl').textContent = r.title; $('meta').textContent = r.meta;
  $('note').textContent = r.note || ''; $('note').hidden = !r.note;
  $('plats').innerHTML = r.plats;
  document.title = r.title + ' · Rudra Kush';
  document.querySelectorAll('.it').forEach(a => a.classList.toggle('on', a.dataset.slug === slug));
  if (push) history.pushState({{ slug }}, '', '../' + slug + '/');
  if (ctl) {{ ctl.loadUri(uri(r)); if (push) setTimeout(() => ctl.play(), 500); }}
}}
$('its').addEventListener('click', ev => {{
  const a = ev.target.closest('.it'); if (!a || ev.metaKey || ev.ctrlKey || !ctl) return;
  ev.preventDefault(); show(a.dataset.slug, true);
  if (innerWidth < 900) document.querySelector('.now').scrollIntoView({{ behavior: 'smooth' }});
}});
addEventListener('popstate', () => {{ const m = location.pathname.match(/releases[/]([^/]+)/); if (m) show(m[1], false); }});
}}
</script>
</body>
</html>
"""


for r in releases:
    d = os.path.join(ROOT, "releases", r["slug"])
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
        f.write(page(r, releases))
    print("built releases/%s/" % r["slug"])
