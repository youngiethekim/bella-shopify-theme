# Integration notes — homepage redesign

## Photo upload

**What exists today.** The theme has no photo-upload backend. The product page
says "Upload photos after checkout", so customers send photos after paying,
outside the theme. That flow is unchanged.

**What the new panel does (prototype by design).**

- File picker (multiple), drag and drop, and a click anywhere on the panel.
- Type check (JPG, PNG, WebP, HEIC/HEIF by default), size limit (50 MB) and
  count limit (50). All three are section settings, so they can be matched to
  the real after-checkout uploader.
- Each problem is explained in a `role="alert"` message. Files are never dropped
  silently: every rejected file is counted and the reason is given.
- Previews, a remove button for each photo, and duplicate protection.
- **Nothing is uploaded.** Files stay in the browser. The status line says
  "Not uploaded yet — you'll send the full-size files after checkout", and there
  is no success message, because no upload happens.
- *Continue to order* links to `/products/virtual-staging?quantity=N`, where N is
  the number of photos chosen.

**Needed to make it real (needs approval: customer data and possibly a paid service).**

1. Choose the storage: Bella's current after-checkout uploader, Shopify Files
   via an app proxy, or a signed-URL bucket the business owns. Customer photos
   must not go to an unapproved third party.
2. Have a backend issue short-lived signed upload URLs. No keys in the theme.
3. Attach the upload batch ID to the cart as a line-item property, e.g.
   `properties[_upload_batch]`, so the order references its photos.
4. Only then add progress bars and an "uploaded" state.
5. Optional, small: let the product page read `?quantity=` to prefill its
   quantity field. Not done, because it touches the ordering page.

## Ordering and checkout

Unchanged. Every CTA goes to existing pages: `/products/virtual-staging`,
`/collections/our-services`, and the service pages. Prices, discounts,
checkout, customer accounts, payments and apps are untouched. Sign In uses
`routes.account_login_url` (or `routes.account_url` when signed in).

## Promotion ("Try Your First Photo Free")

**Business dependency.** The theme has no free-photo offer. The closest is the
$40 first-order voucher on `/pages/sign-up`, which covers one photo at today's
US$37 but is not the same promise. The button links there for review on the
development theme. Before launch, either:

- approve that wording against the voucher, or
- change the label (e.g. "Get $40 Off Your First Order"), or
- clear the link; the button hides itself when its link is empty.

## Analytics

Events go to `window.dataLayer`, which the existing GA/GTM setup reads, and to
`Shopify.analytics.publish` for custom pixels. No file names, images or
personal data are sent.

| Event | When | Parameters |
|---|---|---|
| `bella_hero_cta_click` | Hero "Stage My Photos" | `location` |
| `bella_promo_click` | Hero "Try Your First Photo Free" | `location` |
| `bella_header_cta_click` | Header button | `location` |
| `bella_press_click` | "As featured in" outlet links under the trust bar | `location` |
| `bella_compare_interact` | First drag or key press on the slider (once per load) | `location` |
| `bella_upload_initiated` | First file chosen or dropped | `location` |
| `bella_photos_selected` | Valid photos added | `count` |
| `bella_upload_failed` | A file is rejected | `reason` (type, size, count), `rejected` |
| `bella_order_initiated` | *Continue to order* | `count`, `location` |

Checkout and purchase use Shopify's standard `checkout_started` and
`checkout_completed` events. They are not duplicated here. No real upload
happens, so there is no "upload completed" event; add it with the backend
above.

Funnel: page view → `bella_photos_selected` → `bella_order_initiated` /
`bella_hero_cta_click` → `checkout_started` → `checkout_completed`.

## Header

The redesigned header appears **only on the homepage**, controlled by the
*Header → Use the redesigned header on the homepage* setting. All other pages
keep the current header. On the homepage it **does not include** these
current-header items, because the approved design doesn't show them. Decide
whether that's acceptable:

- the region/currency switcher (Shopify still geolocates currency automatically)
- the tap-to-call phone number

## Other dependencies

- **Official logo file:** upload it in *Header → Logo image*.
- **Approved reference image:** add it to `references/`.
- **Original photos from the mockup**, if they differ from Bella's hero pair.
- **Foliage asset** (transparent), optional.
- **Claims to verify before publishing:** "since 2020" (the press section also
  says 2020), "4.9 Google rating" (used site-wide already), "11,000+
  historical orders" (not found anywhere in the theme), "Free revisions" (the
  product page says "Unlimited revisions · 2 weeks").
- **Store preview:** `shopify theme dev` couldn't run here because the sandbox
  can't reach Shopify's login. Run it locally (see README).

## Press row ("As featured in")

The trust bar section now ends with a press row built from `press` and
`award` blocks. The outlets and article links come from the existing
homepage press section (`sections/bella-press.liquid`, key `press` in
`templates/index.json`): Fortune, The Globe and Mail, CBC News, Inman,
Miami Herald, Storeys, plus the Best of Houzz 2021 award.

- **Forbes is not included.** No Forbes coverage appears anywhere in the
  theme's press records. To add it, open the trust bar in the theme editor,
  add a "Press outlet" block named Forbes and paste the article URL.
  Only do this with a real Forbes article (not a paid contributor or
  sponsored post presented as editorial).
- **Official logos in use:** Fortune and Houzz (Best of 2021 badge). Both
  were taken from Bella's own store files (`fortune-logo-2016-840x485.jpg`
  and the existing Houzz badge logo), cleaned to transparent PNGs and
  saved as `assets/bella-press-fortune.png` / `assets/bella-press-houzz.png`.
  They are shown in monochrome to sit quietly in the row.
- **Still wordmarks:** The Globe and Mail, CBC News, Inman, Miami Herald and
  Storeys. The store only has article screenshots for these, not logo
  files, and the logo source this sandbox tried (Wikimedia) refused
  automated lookups. To switch one over, upload the outlet's official
  logo (transparent PNG or SVG) to its block's "Logo" field in the theme
  editor, or add it to `assets/` and set "Theme asset logo".
- CBC News has no article link (the existing press section links to a
  screenshot image), so it is shown without a link.
