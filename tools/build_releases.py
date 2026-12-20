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


def rows(r):
    out = []
    for key, name, verb in PLATFORMS:
        own = (r.get("links") or {}).get(key, "")
        url = own or artist.get(key, "")
        if not url:
            continue
        action = verb if own else "Profile"
        note = "" if own else '<small>Rudra Kush on ' + name + "</small>"
        out.append(
            f'<a class="plat" href="{e(url)}" target="_blank" rel="noopener">'
            f'{icon(ICONS[key])}<span class="pn">{name}{note}</span>'
            f'<span class="go{"" if own else " soft"}">{action}</span></a>'
        )
    return "\n      ".join(out)


def page(r, others):
    title = e(r["title"])
    meta = " · ".join(x for x in [r.get("type"), r.get("genre"), r.get("date")] if x)
    img = e(r.get("image"))
    url = f"{SITE}/releases/{r['slug']}/"
    more = "".join(
        f'<a class="mini" href="../{e(o["slug"])}/"><span class="mart">'
        + (f'<img src="{e(o["image"])}" alt="" loading="lazy" onerror="this.remove()">' if o.get("image") else "")
        + f'</span><span>{e(o["title"])}</span></a>'
        for o in others
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Rudra Kush</title>
<meta name="description" content="Listen to {title} by Rudra Kush on Spotify, Apple Music, Beatport, SoundCloud and more.">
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
<meta name="theme-color" content="#070707">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:dark;--bg:#070707;--card:#101010;--line:#1e1e1e;--ink:#f5f5f5;--dim:#a9a9a9;--red:#50d95d;--orange:#9bf0a4;--on:#070707;--head:'Anton',Impact,'Arial Narrow',sans-serif}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Inter',system-ui,sans-serif;min-height:100vh;overflow-x:clip}}
a{{color:inherit}}
a:focus-visible{{outline:2px solid var(--orange);outline-offset:3px}}
.bg{{position:fixed;inset:-40px;z-index:-1;background:radial-gradient(circle at 50% 0,#22300c,transparent 60%),var(--bg)}}
.bg img{{width:100%;height:100%;object-fit:cover;filter:blur(40px) saturate(1.3);opacity:.45;transform:scale(1.1)}}
.bg::after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,7,7,.35),rgba(7,7,7,.85) 60%,#070707)}}
nav{{max-width:1100px;margin:0 auto;padding:18px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px}}
.logo{{font-family:var(--head);font-size:22px;letter-spacing:1px;text-decoration:none}}
.back{{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--dim);text-decoration:none;font-weight:600;font-size:15px}}
.back:hover{{color:var(--red)}}
.back svg{{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transform:rotate(180deg)}}
main{{max-width:1100px;margin:0 auto;padding:24px 20px 64px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:center}}
.cover{{aspect-ratio:1;border-radius:8px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#9bf0a4,#50d95d 40%,#0e1404 78%);box-shadow:0 30px 80px rgba(80,217,93,.25),0 10px 30px rgba(0,0,0,.6)}}
.cover img{{width:100%;height:100%;object-fit:cover;display:block}}
.tag{{color:var(--red);font-weight:800;font-size:13px;letter-spacing:.04em}}
h1{{margin:6px 0 4px;font-family:var(--head);font-weight:400;text-transform:uppercase;font-size:clamp(52px,8vw,96px);line-height:.95;text-shadow:0 0 36px rgba(80,217,93,.45)}}
.by{{font-weight:700;font-size:18px}}
.meta{{color:var(--dim);margin:2px 0 26px}}
.plats{{display:grid;gap:10px}}
.plat{{display:flex;align-items:center;gap:14px;min-height:60px;padding:10px 12px 10px 16px;background:rgba(16,16,16,.82);border:1px solid var(--line);border-radius:8px;text-decoration:none;transition:border-color .2s,background .2s}}
.plat:hover{{border-color:var(--red);background:rgba(28,34,18,.9)}}
.ic{{width:26px;height:26px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}}
.pn{{flex:1;font-weight:700;display:flex;flex-direction:column;line-height:1.25}}
.pn small{{color:var(--dim);font-weight:500;font-size:13px}}
.go{{flex:none;min-width:86px;text-align:center;padding:9px 14px;border-radius:4px;background:var(--red);color:var(--on);font-weight:800;font-size:14px}}
.go.soft{{background:transparent;border:1.5px solid #2a3a2c;color:var(--dim)}}
.plat:hover .go.soft{{border-color:var(--red);color:var(--red)}}
.share{{margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;color:var(--dim);font-size:14px}}
.share button{{font:700 14px Inter,sans-serif;color:var(--ink);background:transparent;border:1.5px solid #2a3a2c;border-radius:4px;min-height:44px;padding:0 16px;cursor:pointer}}
.share button:hover{{border-color:var(--red);color:var(--red)}}
.more{{max-width:1100px;margin:0 auto;padding:0 20px 56px}}
.more h2{{font-family:var(--head);font-weight:400;text-transform:uppercase;font-size:30px;margin:0 0 14px}}
.minis{{display:flex;gap:14px;flex-wrap:wrap}}
.mini{{display:flex;align-items:center;gap:12px;padding:8px 14px 8px 8px;background:rgba(16,16,16,.82);border:1px solid var(--line);border-radius:8px;text-decoration:none;font-weight:700}}
.mini:hover{{border-color:var(--red)}}
.mart{{width:52px;height:52px;border-radius:4px;overflow:hidden;background:radial-gradient(circle at 30% 30%,#9bf0a4,#50d95d 40%,#0e1404 78%)}}
.mart img{{width:100%;height:100%;object-fit:cover}}
footer{{text-align:center;color:var(--dim);font-size:13px;padding:0 20px 32px}}
@media(max-width:800px){{main{{grid-template-columns:1fr;gap:28px;padding-top:8px}}.cover{{max-width:380px;width:100%;margin:0 auto}}.info{{text-align:center}}.plat{{text-align:left}}.share{{justify-content:center}}}}
@media (prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
</style>
</head>
<body>
<div class="bg" aria-hidden="true">{f'<img src="{img}" alt="" onerror="this.remove()">' if img else ''}</div>
<nav>
  <a class="logo" href="../../">RUDRA KUSH</a>
  <a class="back" href="../../#releases">{icon(ARROW, '')}All releases</a>
</nav>
<main>
  <div class="cover">{f'<img src="{img}" alt="{title} cover art" onerror="this.remove()">' if img else ''}</div>
  <div class="info">
    <div class="tag">{e(r.get('label'))}</div>
    <h1>{title}</h1>
    <div class="by">Rudra Kush</div>
    <div class="meta">{e(meta)}</div>
    <div class="plats">
      {rows(r)}
    </div>
    <div class="share"><button type="button" id="copy">Copy link</button><span id="msg" role="status"></span></div>
  </div>
</main>
<section class="more">
  <h2>More releases</h2>
  <div class="minis">{more}</div>
</section>
<footer>© <span id="yr"></span> Rudra Kush · <a href="../../">rudrakush.com</a></footer>
<script>
{{
document.getElementById('yr').textContent = new Date().getFullYear();
const msg = document.getElementById('msg');
document.getElementById('copy').addEventListener('click', async () => {{
  try {{ await navigator.clipboard.writeText(location.href); msg.textContent = 'Link copied'; }}
  catch {{ msg.textContent = location.href; }}
}});
}}
</script>
</body>
</html>
"""


for r in releases:
    others = [o for o in releases if o["slug"] != r["slug"]]
    d = os.path.join(ROOT, "releases", r["slug"])
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
        f.write(page(r, others))
    print("built releases/%s/" % r["slug"])
