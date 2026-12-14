# Bella — Shopify Theme

Custom Online Store 2.0 theme for Bella Virtual Staging, built from the
[bella-preview](https://github.com/youngiethekim/bella-preview) design mockups.

Connected to Shopify via the GitHub integration: pushes to `main` update the
theme automatically, and changes made in the Shopify theme editor are committed
back to this repo by Shopify.

- `sections/bella-*` — homepage + service-page sections
- `sections/main-*` — product / collection / cart / blog / search templates
- `templates/page.lookbook.json` — the furniture lookbook page template
- `assets/bella.css` / `bella.js` — ported styles and interactions

## Homepage redesign (branch `claude/adoring-newton-n7bdis`)

Adds a new above-the-fold homepage built from the approved design spec. All
existing homepage sections stay below it, unchanged. Nothing is published:
pushes to `main` deploy, so **merge only after approval**.

| File | What it is |
|---|---|
| `sections/bella-home-hero.liquid` | Headline, gold accent, CTAs, benefits, before/after (the page's only H1) |
| `sections/bella-photo-upload.liquid` | Upload panel: picker, drag and drop, validation, previews (browser-only prototype) |
| `sections/bella-trust-bar.liquid` | Credibility bar; every figure is an editable block |
| `snippets/bella-image-comparison.liquid` | Reusable before/after slider markup |
| `snippets/bella-benefit-icon.liquid` | Bolt, revisions and shield icons |
| `snippets/bella-header-editorial.liquid` | Homepage-only header, rendered by `bella-header` |
| `assets/bella-homepage.css` | Scoped styles and `--bella-*` design tokens |
| `assets/bella-image-comparison.js` | Slider (pointer, touch, keyboard) and the `bellaTrack` analytics helper |
| `assets/bella-photo-upload.js` | Upload panel behaviour |
| `assets/bella-hero-*-{800,1200,1800}.webp` | Responsive hero photos (1.19 MB of JPEG becomes 85–165 KB) |

Edits to existing files: `templates/index.json` (three new sections added
above the others; the old video hero is **disabled, not deleted**);
`sections/bella-header.liquid` and `header-group.json` (homepage header toggle);
`layout/theme.liquid` (hero image preload now points at the WebP pair).

See `VISUAL-QA.md`, `INTEGRATION-NOTES.md` and `qa/`.

### Preview

On a store development theme (your machine, logged in to Shopify):

```bash
shopify theme dev --store bellastaging.myshopify.com
```

Or push this branch as an unpublished theme for review:

```bash
shopify theme push --store bellastaging.myshopify.com --unpublished --theme "Bella redesign preview"
```

Local, no Shopify needed (renders the new sections from the real files):

```bash
cd qa && npm install
```

```bash
npm run preview && npm run shots && node functional.mjs /path/to/test-images
```

Then open `qa/preview/index.html`. `node functional.mjs` expects a folder holding `t0.jpg`, `t1.jpg` and a `notes.txt`.

### Rollback

- Theme editor, homepage: hide the three *Bella …* sections and re-enable
  *Hero (video)*. Then turn off *Header → Use the redesigned header on the homepage*.
- Git: `git revert <merge commit>` on `main`.

### SEO record (before → after)

- Title and meta description: unchanged (Booster SEO owns them).
- Canonical, robots, hreflang handling, Organization JSON-LD (`bella-seo`): unchanged.
- H1: "Virtual Staging & 3D Rendering for Real Estate" → "Make every listing
  irresistible." Still exactly one H1. **Risk:** the keyword phrase leaves the H1.
  It remains in the title, the meta description and the sections below.
  Watch rankings for "virtual staging" after launch.
- All indexable homepage copy below the fold is kept.
- New internal links: header nav and services dropdown. All point at URLs that
  already exist in this theme. Confirm `/pages/partnership` is the right
  For Businesses page.

### Approval checklist

- [ ] Approved reference committed to `references/` and `npm run compare` reviewed
- [ ] Headline font approved: Bodoni Moda with an italic second line (hero setting; see `qa/comparisons/typography-candidates.png`)
- [ ] Logo confirmed: the current BELLA wordmark (or upload an image logo in Header settings)
- [ ] "Try Your First Photo Free": wording approved against the $40 voucher, relabelled, or hidden
- [ ] Trust figures verified: since 2020, 4.9 Google, 11,000+ orders, free revisions
- [ ] Press row: confirm outlets/links; add Forbes only with a real article link; upload official logos for Globe and Mail, CBC News, Inman, Miami Herald, Storeys (Fortune + Houzz done); check outlet logo usage is OK
- [ ] Homepage without the region switcher and phone number accepted
- [ ] "For Businesses" link target confirmed
- [ ] Upload panel stays a browser-only prototype for launch (or backend approved)
- [ ] Reviewed on an unpublished theme on desktop and phone
- [ ] Test checkout in a test-payment environment
- [ ] Lighthouse on the store preview, compared with the live homepage
- [ ] Merge to `main` (this deploys)
