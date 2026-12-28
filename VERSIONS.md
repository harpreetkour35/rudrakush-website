# Saved versions of rudrakush.com

## Shop only, artist page off the site (27 Dec 2026, live)

The Artist menu link is gone, and `artist/` and `about/` send visitors to the home page. The full artist page is saved on the
branch **artist-page-saved-2026-12-27**. To bring it back: `git checkout artist-page-saved-2026-12-27 -- artist/index.html`,
then remove 'artist' from the old addresses list in `tools/build_store.js`. The song pages at `releases/` stay online.

## Logo header, six-bassline demo, This is Rudra Kush (27 Dec 2026, live)

RKS logo left and the name centred in a taller header. On the Afterhour page the six previews sit to the right of the tracks.
The home page demo is rebuilt from the six preview basslines (`python3 tools/make_demo.py`), and the Spotify section shows
his playlist photo on red. The version before this is saved on the branch **before-header-demo-spotify-2026-12-27**.

## Loop clips removed from every saved version (27 Dec 2026)

The 44 bassline clips that are not previews were deleted from the whole project history, on every branch, because the project is public.
Older versions can still be restored, but only the six preview loops will play in them.
Nothing in the shop links to `artist/` any more. The page itself stays online.

## Six preview loops, Spotify playlist, labels list (27 Dec 2026, live)

Only Immersive, Dissonant, Crisp, Mesmeric, Throbbing and Vein can be previewed; the other 44 loops are off the site.
The home page Spotify button opens the "This is Rudra Kush" playlist, and the "Music, DJ sets and bookings" button is off the
home page (the page at `artist/` stays). The version before this is saved on the branch **before-six-previews-2026-12-27**.

## Afterhour page: artwork left, play area right (27 Dec 2026, live)

The product details and the groove lab are one section: artwork, price and Buy on the left, the play area on the right.
The version before this is saved on the branch **before-side-by-side-2026-12-27**.

## Afterhour home page and groove lab on the product page (27 Dec 2026, live)

Afterhour Vol 1 leads the home page instead of the portrait, templates use their real artwork (`covers/`),
titles use Anybody Black in its wide cut (`fonts/anybody.woff2`), and the groove lab sits on the Afterhour product page.
The version before this is saved on the branch **before-afterhour-home-2026-12-27**.




## Groove lab test page (26 Dec 2026)

The groove lab lives at rudrakush.com/test/ (not linked from the menu, hidden from search engines).
Files: `lab.css`, `lab.js`, `loops/` and the markup in `tools/lab.html`; `node tools/build_store.js` rebuilds it.

## Afterhour Vol 1 in the shop (26 Dec 2026)

The sample pack has its own page at `products/afterhours-vol-1/`, is first in the shop and on the home page,
and has a 46-second demo (`audio/afterhours-vol-1-demo.mp3`, six of the basslines with Rudra's kick and snare).
The shop pages are built from `store.js`, `peaks.js` and `views.js`: after changing them run
`node tools/build_store.js`.

## Today's work, saved (26 Dec 2026)

The groove lab, Rudra Kush Sounds name, new fonts and brand palette were taken off the live site on
26 Dec 2026 and the site went back to how it was that morning. All of that work is saved on the
branch **groove-lab-2026-12-26**. Later the same day the name, fonts and palette were put back on
the live site (without the groove lab). To bring it back:

```
git checkout master
git reset --hard groove-lab-2026-12-26
git push --force origin master
```

## Rudrakush Academy (25 Dec 2026, live)

The home page is now the Rudrakush Academy store. The artist site moved to `artist/`, and the song pages
stay at `releases/`. The store pages are built files: change the source and build again, rather than editing them here.

To put the artist site back on the home page, restore the branch **artist-site-backup**:

```
git checkout master
git reset --hard artist-site-backup
git push --force origin master
```

## Version 1.0 (finalized 20 Dec 2026)

- Commit: `88e9fd746eebee577e361ab3c3668e2e9500c58c` ("Hero paragraph: lighter weight (Inter 300)")
- Saved copy on GitHub: branch **v1.0-final** (do not edit this branch)
- Look: parrot green #50D95D, green block behind KUSH, Producer · DJ · Sound designer line,
  hero paragraph in light Inter, releases sliding right to left, logo hover with green block
  behind KUSH, 10 releases with song pages.

To restore version 1.0 on the live site:

```
git checkout master
git reset --hard v1.0-final
git push --force origin master
```

## Press kit test (20 Dec 2026, not final)

Mood taken from the press kit PDF: warm charcoal background, rust-red glow, film grain,
torn paper corner, wide heavy headings (Unbounded, self-hosted in fonts/), Roboto body text,
deep red accent #b3121f, black-and-white hero video. The theme layer is the
`<style id="presskit">` block at the end of index.html. To undo everything, restore version 1.0.

### Press kit test, round 2 (20 Dec 2026, not final)

Dots in the role line (DJ · Producer · Sound designer), sized to end where KUSH ends; lighter, smaller
hero paragraph; torn paper strip (inline SVG `.tear`) at the top of the hero; "Also plays" removed
from Booking; booking form now sends directly through FormSubmit (formsubmit.co) to rudrakush09@gmail.com
and shows a success message, then clears.

### Press kit test, round 3 (20 Dec 2026, not final)

Hero: R, K, the role line, the paragraph and the buttons share one left edge (measured from the real
letter shapes), and the role line ends exactly where the H of KUSH ends. Torn paper strip is now an
image (tear.png, made by tools/make_tear.py) with paper grain, a fibrous white torn edge and a soft shadow.
Booking: "Or email" line removed.
