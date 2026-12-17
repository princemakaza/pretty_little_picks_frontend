# Pretty Little Picks ✦

**Little treats, big smiles. Small beginnings. Big possibilities.**

Website for Pretty Little Picks, a South African business that supplies ready-made pamper packs **to resellers**. Every pack has a minimum order quantity (MOQ). Shoppers fill a cart and **send the order to us on WhatsApp**; we reply with payment details.

This is a **fully static site**: no database, no server, no login. Products and settings live in two code files. (A backend with an admin panel and online payments is planned as a separate project.)

|           |                                                                                                 |
| --------- | ----------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router) with static export (`output: "export"`), TypeScript                     |
| State     | Redux Toolkit + RTK Query (`cart`, `ui`, `checkout` slices; cart + theme saved in the browser)  |
| UI        | MUI 9 with a custom light/dark “soft candy boutique” theme, Framer Motion                       |
| Forms     | React Hook Form + Zod                                                                           |
| Hosting   | Cloudflare (static assets, `wrangler.jsonc`)                                                    |
| Tests     | Vitest (cart/MOQ, WhatsApp order message, colour contrast), Playwright (add to cart → WhatsApp) |

---

## 1. Run it locally

Requirements: **Node 22.19+** (24 recommended).

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

| Command             | What it does                                                                    |
| ------------------- | ------------------------------------------------------------------------------- |
| `npm run build`     | Builds the static site into `./out`                                             |
| `npm start`         | Serves `./out` on http://localhost:3000 (run `npm run build` first)             |
| `npm run preview`   | Builds and serves it with Wrangler, exactly like Cloudflare does                |
| `npm run deploy`    | Builds and deploys to Cloudflare from your machine (`npx wrangler login` first) |
| `npm run lint`      | ESLint                                                                          |
| `npm run typecheck` | TypeScript                                                                      |
| `npm test`          | Unit tests                                                                      |
| `npm run test:e2e`  | Browser test (`npm run build` first; uses `npm start`)                          |
| `npm run assets`    | Regenerates logos/icons and recompresses product photos                         |

## 2. Changing products and settings

Everything the owner changes lives in **`src/data/`**. Edit, commit and push to `main`: Cloudflare rebuilds the site in a couple of minutes.

### Products: [`src/data/products.ts`](src/data/products.ts)

- **Price:** in cents. R30.00 → `3000`.
- **Minimum order:** `moq`. Colourways of the same product count together.
- **Stock:** `stock` for packs without colourways, or each colourway's `stock`. **Low stock** shows automatically at or below `lowStockThreshold` (in settings); **Out of stock** shows at 0.
- **Status:** `"IN_STOCK"`, `"OUT_OF_STOCK"`, `"COMING_SOON"` or `"HIDDEN"` (hidden packs disappear from the shop).
- **Photos:** put the image in `public/products/` (JPG, about 1200 px wide) and set its path, e.g. `/products/scrunchie-pack.jpg`. The first image is the cover.
- **New product:** copy an existing block and give it a new, unique `slug` (lowercase-with-dashes; it becomes the URL `/shop/<slug>`).

### Settings: [`src/data/settings.ts`](src/data/settings.ts)

WhatsApp number (orders go here), announcement bar, delivery fee and free-delivery threshold, delivery estimate, SABC 2 _Our Space_ banner (shows **“Watch on 17 Dec”** before `pressDate` and **“As seen on”** from that day), founder name/photo/story, TikTok and other social links, and the profit example on the home page.

### Founder privacy

Our founder is a minor. The site only ever shows a **first name** (or “our young founder” when `founderName` is empty) and a photo the family chose (`founderPhoto: ""` hides it). Never add a surname, school, suburb or personal contact details. All contact buttons go to the **business** WhatsApp.

## 3. How ordering works

1. Resellers add packs to the cart. The quantity stepper starts at the MOQ and won't go lower; mixed colourways count together.
2. At **Checkout** they enter their details and delivery address (saved in their browser for next time) and tap **Order on WhatsApp**.
3. The site creates an order reference like **PLP-7K2QXM** and opens WhatsApp with the full order: items, totals, delivery fee and address.
4. You confirm stock, reply with payment details, and courier the packs once paid. Send the tracking number on WhatsApp.

The **Contact** form also opens WhatsApp with the message filled in. Nothing is stored on a server.

## 4. Deploying to Cloudflare

The Cloudflare project is a **Worker with static assets** that serves the `./out` folder (see [`wrangler.jsonc`](wrangler.jsonc)).

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository** → this repo.
2. Settings:
   - Worker name: `pretty-little-picks-website` (must match `name` in `wrangler.jsonc`)
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. **Build variable:** `NEXT_PUBLIC_SITE_URL` = your site's address, e.g. `https://prettylittlepicks.co.za` (no trailing slash). It's used for the sitemap, social sharing previews and Google product data.
4. Every push to `main` rebuilds and deploys. The free Workers plan is enough: serving static files doesn't use Worker CPU time.

Security headers are set in [`public/_headers`](public/_headers). Unknown URLs show the site's own 404 page.

## 5. Project structure

```
src/
  data/           products.ts, settings.ts  ← edit these
  app/            pages (App Router), sitemap, robots, manifest
  components/     layout, shop, product, checkout, home, motion, common
  store/          Redux store, slices, RTK Query api (reads src/data for now)
  lib/            pricing/MOQ rules, money formatting, WhatsApp order message, validation
  theme/          colours, typography, MUI theme
public/           brand assets, product photos, og.png, _headers
tests/            unit (Vitest) and e2e (Playwright)
scripts/          build-assets.mjs (logo, icons, photo compression)
```

## 6. Notes

- **Backend:** set `NEXT_PUBLIC_API_URL` (no trailing slash) to connect the site to the backend. The shop list, cart and checkout then use its prices and stock, and each order is saved before WhatsApp opens. Without it, or if the backend is down, the site works on its own from `src/data`. For local work put it in `.env.development.local`, so a local address never ends up in a deployed build.
- **Cart:** with a backend, people must sign in to fill a cart, and it is saved to their account. Without one, the cart stays in the browser and nobody signs in. `npm run test:e2e` covers the version without a backend.
- **Accounts and admin** (only with a backend): `/login`, `/register`, `/account` and `/admin`. Sign-in uses Firebase Authentication. For Google sign-in, add the site's address in the Firebase console under **Authentication > Settings > Authorized domains**.
- **Products added on the admin page** open at `/product?pack=<slug>`. Search engines only see the products in `src/data/products.ts`, so add a product there too if it should be found on Google.
- **Prices in the cart are refreshed** from the product list on the cart and checkout pages, so a price or stock change after a shopper added packs is picked up.
- **Colour contrast:** a few logo colours fail WCAG AA as text on white, so text uses slightly deeper shades (e.g. Candy Pink `#EC6A9C` → `#C93A76` for buttons and prices). `tests/unit/contrast.test.ts` checks every pair the UI uses. The logo colours are kept for decoration.
- **Third-party brands** that appear on some items in the product photos are not used anywhere in the site's own design.
- The **Terms, Privacy (POPIA), Returns and Delivery** pages are starting templates. Please have them reviewed before launch.
- The Scrunchie and Perfume packs use illustrated placeholders until real photos are added.
