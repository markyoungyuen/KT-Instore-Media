# momenTouch product landing page

The mobile page a shopper sees after tapping a momenTouch NFC tag or scanning the QR code on the shelf.
It follows the "Landing page examples" slide in *Connected Shelf Network Proposal.pdf*:
product video, product details, how-to, key ingredients, reviews, an in-store coupon, and links to the brand's channels.

Plain HTML, CSS and a little JavaScript. No build step, no backend, no tracking, no outside libraries.

```
index.html              the page
assets/css/styles.css   styles; brand colours are the variables at the top
assets/js/main.js       coupon reveal, copy code, share button, sticky button
assets/img/             placeholder product image and favicon
.nojekyll               tells GitHub Pages to serve files as they are
```

## Preview

Open `index.html` in a browser, or run a local server from this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. To try it on a phone, use your computer's local IP address (same Wi-Fi), e.g. `http://192.168.1.20:8000`.

## Publish with GitHub Pages

1. Create a repository on GitHub and push this folder's files to the `main` branch (the PDFs don't need to go in it).
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
3. After a minute the page is live at `https://<username>.github.io/<repo>/`.

All links in the page are relative (`assets/...`), so it works at that sub-path with no extra configuration.
If you later use a custom domain, add it under Settings → Pages; nothing in the code needs to change.

## Point the NFC tag / QR code at it

Use the live URL. Adding a source tag lets you tell taps from scans later if you add analytics:

- NFC: `https://<username>.github.io/<repo>/?src=nfc`
- QR: `https://<username>.github.io/<repo>/?src=qr`

The page ignores these parameters, and GitHub Pages gives no visitor logs. The interaction reports in the deck
need a redirect or analytics service in front of this page, which is outside this static site.

For more than one product, copy `index.html` into a folder per product (e.g. `glow-serum/index.html`), fix the
`assets/` paths to `../assets/`, and give each tag its own URL.

## What to replace

Search the code for `REPLACE` to find every placeholder.

| Item | Where |
|---|---|
| Brand name / logo | `index.html` header and footer |
| Product name, description, size, price | Hero section |
| Product photo (square, ~1200×1200 JPG or WebP) | `assets/img/product.svg` → update `src` in hero |
| Video link | `#video` section |
| Features, variants, full ingredient (INCI) list | `#info` section; approved claims only |
| How-to steps | `#how-to` |
| Key ingredients | `#ingredients` |
| Reviews and rating | `#reviews`; real reviews only, with the brand's OK, or remove the section |
| Coupon code, barcode, terms, expiry | `#offer`; if the till must scan it, use the retailer's barcode image |
| LINE, Instagram, Facebook, website, membership links | `#connect` |
| Brand colours | top of `assets/css/styles.css` |
| Share image (`og:image`, absolute URL) | `<head>` of `index.html` |
| Demo banner | delete the `demo-banner` line at the top of `<body>` |
