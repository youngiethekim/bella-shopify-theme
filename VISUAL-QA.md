# Visual QA — homepage redesign

## Status: not yet compared against the approved design

The approved reference (`references/bella-approved-design.webp`, 1672 × 941)
has **not been added to this repository**, so no pixel comparison has been
run and **no claim of a match is made**. Everything below was built from the
written specification and measured against those numbers.

As soon as the image is committed to `references/`:

```bash
cd qa
npm run preview
npm run shots
npm run compare
```

`shots` reads the reference's real size and captures the 1672 × 941 viewport.
`compare` writes `qa/comparisons/side-by-side.png`, `overlay.png` (50 %) and
`diff.png`, and prints the share of differing pixels. Photographic areas will
differ wherever the reference uses photos Bella does not have (see below), so
judge structure (positions, sizes, line breaks) separately from photo pixels.

## Measured against the written spec (1672 × 941, local preview)

| Element | Spec | Rendered (x, y, w, h) | Within 5 px |
|---|---|---|---|
| Header height | ≈ 96 | 96 | yes |
| Logo width | 185–190 | 188 (wordmark fallback, see below) | yes |
| Header button | ≈ 235 × 55 | 235 × 55 | yes |
| Hero image top | ≈ 120 | 120 | yes |
| Comparison | ≈ 894 × 478 | 895 × 479 | yes |
| Image ratio | ≈ 1.87 | 1.87 | yes |
| Content width | ≈ 90–91 % | 1492 px (89.2 %), per `--bella-content-width` | yes |
| Column gap | ≈ 30 | 30 | yes |
| Headline | 2 lines | 2 lines at every width 375–1920 (Bodoni Moda 68 px) | — |
| Gold accent | 96 × 6, r 3 | 96 × 6, r 3 | yes |
| Primary button | ≈ 274 × 61 | 273 × 61 | yes |
| Secondary button | ≈ 279 × 61 | 278 × 61 | yes |
| Button gap | ≈ 16 | 16 | yes |
| Description | 24 px, 2 lines, ≤ 570 | 22 px light, 2 lines, 567 (type pass) | size changed on request |
| Upload panel | ≈ 1240 × 134, top +42 | 1240 × 134 at y 641 (42 below hero) | yes |
| Choose Photos | ≈ 170 × 51 | 170 × 51 | yes |
| Trust bar | ≈ 92 % × 98, top +35 | 1492 × 98, 35 below panel | height yes; width uses the shared content width (89 %) |
| Large statistics | ≈ 40 px | 40 px | — |

## Known or likely differences

1. **Headline font** — Bodoni Moda (a light, high-contrast didone) with an italic
   second line is now the default, chosen to read as more high-end. It's set at
   weight 500, optical size 24, so the hairlines don't look faded; it is sized to
   68 px so the headline keeps its two lines. Body copy uses Jost at weight 300, and
   nav and button labels are 16 px with slight tracking. This is a deliberate move
   away from the written spec's 76 px heading and 24 px body, at the owner's request.
   DM Serif Display, the previous default, is still one setting away. The theme has
   no licensed serif (only Jost), so every candidate is an open-licence Google Font.
   `qa/comparisons/typography-candidates.png` shows six candidates at the reference
   size. The hero section's *Heading font* setting switches between the four best
   fits without code changes.
2. **Logo** — uses the current site's logo: the letter-spaced "BELLA" wordmark
   (Jost 400, 0.5 em tracking) from *Header → Wordmark text*. The live header
   shows the same thing, because no logo image is set. If an image is uploaded in
   *Header → Logo image*, both headers switch to it, drawn 188 px wide here.
3. **Photos** — the comparison uses Bella's own `hero-before/after` pair (same room
   and camera position). If the reference shows a different room, that is an
   asset swap in the hero settings, not a layout change.
4. **Trust bar statistics** are stacked (figure above label). Whether the reference
   places them side by side can't be confirmed without the image.
5. **Foliage** — not shown: no transparent foliage asset exists. The hero has an
   optional *Decorative foliage* image setting.
6. **Nav font** — Jost 400 at 19 px, the theme's existing typeface. Unconfirmed against
   the reference.

## Responsive checks (local preview)

No horizontal scroll at 1920, 1672, 1648, 1440, 1280, 1024, 768, 430, 390 or 375.
The headline holds two lines at every width. Below 900 px the hero stacks in the
mobile order from the spec: headline, text, primary, secondary, comparison,
benefits, upload, trust. Screenshots: `qa/screenshots/home-<width>.png`, and
`home-375-menu-open.png` for the open mobile menu.
