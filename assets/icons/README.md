# App icon sources

Union & Parchment mark: a parchment speech bubble with an ink-navy star on a
navy square (the star in a speech bubble points to the oral test format).

| Source | Used for |
|---|---|
| `icon-rounded.svg` | `public/icons/icon-192.png`, `icon-512.png`, favicon 32/48 px |
| `icon-full.svg` | `public/icons/apple-icon-180.png` (iOS rounds the corners) |
| `icon-maskable.svg` | `public/icons/icon-maskable-512.png` (mark inside the safe zone) |
| `icon-small.svg` | favicon 16 px (star only; the bubble blurs at that size) |

Regenerate with `rsvg-convert` (for example
`rsvg-convert -w 512 -h 512 icon-rounded.svg -o ../../public/icons/icon-512.png`)
and build `app/favicon.ico` from the 16, 32 and 48 px PNGs with
`magick f16.png f32.png f48.png ../../app/favicon.ico`.
