# Deals Saver

An Amazon-affiliate deals storefront built with Next.js 15 (App Router), React 19, MongoDB/Mongoose and CSS Modules.
Visitors browse Amazon deals; every "Get deal" button is an Amazon affiliate link. Deals are imported and re-priced
daily from the Amazon Creators API, and admins can also add products by hand.

## Quick start

```bash
npm install
cp .env .env.local          # or create .env.local, see "Environment"
npm run deals:sync          # pull real deals from Amazon (needs Creators API credentials)
npm run dev                 # http://localhost:3000
```

### First admin account

Run `npm run admin:create` on a machine with `MONGODB_URI` set. It asks for the email, name and password (hidden
prompt, 12+ characters) and writes the account straight to the database; there is no web endpoint for this. Running it
for an existing email resets that account's password and signs it out everywhere. Then sign in at `/login`; add more
admins from **Admin → Team**.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string |
| `AUTH_SECRET` | yes | ≥32 random chars, signs admin session JWTs |
| `NEXT_PUBLIC_APP_URL` | yes (prod) | Canonical site URL for metadata and sitemap |
| `API_KEY` | optional | Bearer token for server-to-server `POST /api/products/create`. Unset = disabled |
| `AMAZON_CREATORS_CLIENT_ID` | for sync | Creators API "Credential ID" (Associates Central → Tools → Creators API) |
| `AMAZON_CREATORS_CLIENT_SECRET` | for sync | Creators API "Secret" |
| `AMAZON_CREATORS_CREDENTIAL_VERSION` | optional | `3.1` NA (default), `3.2` EU, `3.3` Far East; picks the token endpoint |
| `AMAZON_PARTNER_TAG` | for sync | Your Associates tag, e.g. `yourtag-20` |
| `AMAZON_MARKETPLACE` | optional | Default `www.amazon.com` |
| `CRON_SECRET` | for cron | ≥16 random chars; Vercel Cron sends it as a Bearer token to `/api/cron/deals` |
| `DEALS_MIN_DISCOUNT`, `DEALS_PAGES_PER_KEYWORD` | optional | Import threshold (default 20%) and result pages per keyword (default 1) |
| `NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG` | recommended | Forced onto every outbound Amazon link (replaces any other tag). Run `npm run deals:retag` after changing it |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | optional | Google Analytics 4 (consent defaults to denied) |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, `NEXT_PUBLIC_ADSENSE_*_SLOT`, `NEXT_PUBLIC_SHOW_ADS`, `NEXT_PUBLIC_ADS_TEST_MODE`, `NEXT_PUBLIC_USE_GOOGLE_CMP` | optional | AdSense: publisher ID, 10-digit ad unit IDs per position (placeholders render nothing), on/off switch, placeholder boxes for layout checks, and hand consent over to Google's certified CMP. See `src/lib/utils/adsConfig.ts`. |

## Deal automation

Products come from Amazon's official **Creators API** (the successor of PA-API 5, which Amazon retired in 2026).
Access requires an approved Associates account with recent qualifying sales; create credentials in
Associates Central → Tools → Creators API. Old `PAAPI_*` keys do not work with it.

| Command | What it does |
| --- | --- |
| `npm run deals:sync` | Daily job: refresh every stored price, import new deals, hide stale ones |
| `npm run deals:import` | Search for new deals only (`-- --dry-run` previews without writing) |
| `npm run deals:refresh` | Re-price stored products only |

Options: `--min-discount 30`, `--pages 2`, `--keywords "air fryer,blender" --index HomeAndKitchen --category "Home & Kitchen"`.
What gets searched lives in `src/lib/amazon/dealTargets.ts`; edit the keywords there.

How a run behaves:
- Searches each target for new-condition, in-stock items at least `DEALS_MIN_DISCOUNT`% off, re-checks the
  discount from the returned buy-box price, and stores only items with an Amazon-hosted image.
- Products you added by hand keep their title, description and category; only price fields are updated.
- Auto-imported products are hidden (`isActive: false`) when the deal ends or Amazon stops returning them,
  and come back if a later search finds them discounted again.
- Amazon requires displayed prices to be no older than 24 hours, so any auto-imported product whose price
  could not be confirmed in that window is hidden. If credentials break, the store empties within a day.
- Product pages show "Price as of <time>" with Amazon's standard price disclaimer.

**Scheduling.** On Vercel, `vercel.json` runs `GET /api/cron/deals` daily at 06:00 UTC (set `CRON_SECRET`).
Elsewhere, call that URL with `Authorization: Bearer $CRON_SECRET`, or run `npm run deals:sync` from cron.
Admins can also press **Sync now** on `/admin`, which shows the last runs and any errors.

`npm run deals:crawl` is the old Puppeteer scraper. Scraping Amazon is against its Conditions of Use and the
Associates Operating Agreement and can get the account closed; prefer the API.

## Architecture

```
src/
  app/                    routes (server components by default)
    page.tsx              home: hero, deal of the day, ticker, aisles, grids
    products/             listing with filters, sort, pagination (all URL-driven)
    product/[slug]/       product page; slug = readable-title-ASIN, non-canonical slugs 308-redirect
    categories/           category directory
    admin/                dashboard + add-product (requireAdmin() on every page)
    api/                  JSON routes, thin wrappers over lib/products
    content.module.css    shared styles for editorial pages (about, faq, guides…)
    globals.css           design tokens (light + dark) and base styles
  components/
    layout/               Header, SearchBox (autocomplete), ThemeToggle, Footer, Logo
    product/              ProductCard (price tag), DiscountStamp, Gallery, ProductGrid
    products/             Filters, Pagination (server components, plain links)
    admin/                ProductForm (with live card preview), LogoutButton
  lib/
    products/filters.ts   parse/validate query params, build /products URLs (shared client+server)
    products/queries.ts   every product DB read; never throws, returns empty on DB failure
    products/format.ts    price formatting, slugs, image fallback
    amazon/               Creators API client, item normalization, sync jobs, deal targets
    auth/                 JWT session cookie + guards
    db/                   connection cache and Mongoose models
scripts/deals.ts          deal automation CLI (import / refresh / sync)
src/scripts/              offline Amazon crawler / PA-API importer (not part of the web app)
```

**Theming.** Colors are CSS variables keyed on `<html data-theme>`. An inline script in `app/layout.tsx` sets it
before first paint (saved choice, else system preference), so there is no flash. Components never branch on theme in JS.

**Data and resilience.** Pages read through `lib/products/queries.ts`. If MongoDB is down, pages render empty states
and `next build` still succeeds.

**Security.** Security headers and the CSP live in `next.config.mjs`. Product creation needs an admin session or the
`API_KEY` bearer token. Short-link expansion only contacts Amazon short-link hosts. Login and newsletter are
rate-limited in memory (per instance). Login redirects accept same-site paths only.

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `deals:sync`, `deals:import`, `deals:refresh`,
`deals:crawl` (legacy scraper, see above), `verify:ads`.

The site is English-only; UI strings live in `src/locales/en`.
