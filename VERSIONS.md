# Saved versions of rudrakush.com


## Groove lab on the home page (26 Dec 2026, live)

The top of the home page is now the groove lab: built-in drums (deep kick, pumping 16th hats, off hat,
snare) and Afterhours Vol 1 basslines that visitors drag onto the tracks. Files: `lab.css`, `lab.js`,
and the `<section class="gl">` markup in `index.html` (also copied into the home view in `views.js`).
Bassline previews: the first 4 bars of each real loop (127 BPM), 128 kbps MP3 in `loops/afterhours/`; cover in `img/afterhours.jpg`.
To take it off, put back the previous hero from commit bea3823.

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
