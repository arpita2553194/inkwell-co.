# Inkwell & Co. — Web Development Capstone

A production-ready front-end e-commerce catalog built with plain HTML/CSS/JavaScript
(ES modules) — no framework, no build tool required to run it, no bundler lock-in.

## What's implemented

**Modular architecture** — every concern is its own file: routing (`js/router.js`),
state (`js/cart-store.js`), data (`js/data/products.js`), reusable UI
(`js/components/`), and pages (`js/pages/`). `main.js` is the only file that wires
them together.

**Client-side routing** — a small History-API router (`js/router.js`) handles
`/`, `/shop`, `/shop?category=Pens`, `/product/:id`, `/cart`, and `/about` with
no full page reloads, plus a 404 fallback. `_redirects` (Netlify) and
`vercel.json` (Vercel) are included so deep links like `/product/nib-01` resolve
correctly after a hard refresh.

**Asset optimization** — product imagery is hand-authored inline SVG
(`js/components/icons.js`), so there are **zero image network requests**.
`build.js` is a zero-dependency Node script that minifies the CSS and prints a
payload report (run with `node build.js`). Fonts are loaded with
`font-display: swap` and only the two families actually used.

**State** — the cart persists to `localStorage` and survives a refresh; a
pub/sub (`onCartChange`) keeps the navbar badge in sync across pages.

## Run it locally

No build step is required — it's static files.

```bash
# any static server works, e.g.:
npx serve .
# or
python3 -m http.server 8080
```

Then open the printed local URL.

## Deploy it

### Netlify (easiest — drag and drop, ~30 seconds)
1. Go to https://app.netlify.com/drop
2. Drag the whole project folder onto the page
3. Netlify gives you a live `.netlify.app` URL immediately
4. `_redirects` is already in the project, so refreshing on `/product/nib-01`
   or `/cart` works correctly

### Vercel
1. Go to https://vercel.com/new
2. Import this folder (or push it to a GitHub repo first and import that repo)
3. Framework preset: **Other** — no build command needed, output directory is `.`
4. Deploy — `vercel.json` already handles SPA rewrites

### GitHub Pages
1. Push this folder to a GitHub repo
2. Repo Settings → Pages → Deploy from branch → `main` / root
3. Note: GitHub Pages doesn't support the rewrite rules above, so deep links
   need a small `404.html` that redirects to `index.html` if you use this
   option — Netlify or Vercel avoid that extra step

### Optional: run the optimization build first
```bash
node build.js
```
This produces a `dist/` folder with minified CSS and a printed size report.
You can deploy `dist/` instead of the project root if you want the minified
version live — both work identically since `dist/index.html` is a full copy.

## Project structure

```
inkwell/
├── index.html            single-page shell
├── css/style.css          all styling (design tokens at the top)
├── js/
│   ├── main.js             app entry point — wires router + global cart clicks
│   ├── router.js            History API router
│   ├── cart-store.js         localStorage cart + pub/sub
│   ├── data/products.js       product catalog (swap for a real API later)
│   ├── components/            navbar, footer, product card, inline icons
│   └── pages/                 home, shop, product detail, cart, about
├── build.js               minifies CSS, reports asset weight
├── _redirects              Netlify SPA fallback
├── vercel.json              Vercel SPA fallback
└── README.md
```

## Extending it

- **Real backend**: replace the array in `js/data/products.js` with a
  `fetch('/api/products')` call — `shop.js` and `product.js` already treat
  the import as the single source of truth, so nothing else changes.
- **Real checkout**: `main.js`'s `checkoutBtn` handler is the one place a
  payment provider (Stripe Checkout, etc.) would hook in.
- **More products**: add entries to the `PRODUCTS` array in
  `js/data/products.js` — cards, filtering, and detail pages pick them up
  automatically.
