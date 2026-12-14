# Pretty Little Picks ✦

**Little treats, big smiles. Small beginnings. Big possibilities.**

Online shop + admin portal for Pretty Little Picks, a South African business that supplies ready-made pamper packs **to resellers**. Every pack has a minimum order quantity (MOQ). Payments go through **PayFast**; orders can also be placed via **WhatsApp**.

|           |                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions), TypeScript                              |
| State     | Redux Toolkit + RTK Query (`cart`, `ui`, `checkout` slices; cart + theme persisted to localStorage) |
| UI        | MUI 9 with a custom light/dark “soft candy boutique” theme, Framer Motion                           |
| Data      | PostgreSQL + Prisma 7                                                                               |
| Auth      | Auth.js (NextAuth v5) credentials, bcrypt, DB-backed rate limiting                                  |
| Forms     | React Hook Form + Zod (validated again on the server)                                               |
| Payments  | PayFast behind a `PaymentProvider` interface (add Yoco/Ozow later without touching checkout)        |
| Uploads   | Cloudinary (falls back to `/public/uploads` in local dev), compressed in the browser first          |
| Email     | Resend (falls back to logging emails in the console)                                                |
| Tests     | Vitest (cart/MOQ, PayFast signatures, colour contrast), Playwright (add to cart → checkout)         |

---

## 1. Run it locally

Requirements: **Node 22.19+** (24 recommended) and **Docker** (for a local Postgres), or any Postgres URL (Neon / Supabase).

```bash
npm install                     # also generates the Prisma client
cp .env.example .env            # then edit: AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run db:up                   # starts a Postgres container on localhost:5433 (skip if using Neon/Supabase)
npm run db:migrate              # creates the tables
npm run db:seed                 # loads the 3 packs, colourways, categories and the admin user
npm run dev                     # http://localhost:3000
```

Admin portal: <http://localhost:3000/admin>. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.

Other scripts:

| Command                                                 | What it does                                                                           |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `npm run build` / `npm start`                           | Production build / server                                                              |
| `npm run lint` · `npm run typecheck` · `npm run format` | ESLint · `tsc` · Prettier                                                              |
| `npm test`                                              | Vitest unit tests                                                                      |
| `npm run test:e2e`                                      | Playwright smoke test (needs `npx playwright install chromium` once, and a running DB) |
| `npm run db:studio`                                     | Browse the database                                                                    |
| `npm run assets`                                        | Regenerate logo SVG/PNG/WebP, favicon, app icons and placeholder pack images           |

## 2. Environment variables

All are listed in [`.env.example`](.env.example).

| Variable                                                                                    | Required       | Notes                                                                                |
| ------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                                                      | ✓              | Public URL, no trailing slash. Used for PayFast return/notify URLs, sitemap, OG tags |
| `DATABASE_URL`                                                                              | ✓              | Postgres connection string                                                           |
| `AUTH_SECRET`                                                                               | ✓              | `openssl rand -base64 32`                                                            |
| `AUTH_TRUST_HOST`                                                                           | ✓ when hosted  | `true`                                                                               |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`                                               | for seeding    | The parent/guardian admin account (password ≥ 10 chars)                              |
| `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`, `PAYFAST_PASSPHRASE`                         | ✓              | Defaults in `.env.example` are PayFast's public **sandbox** credentials              |
| `PAYFAST_SANDBOX`                                                                           | ✓              | `true` until you go live                                                             |
| `PAYFAST_SKIP_IP_CHECK`                                                                     |                | Only for local ITN testing through a tunnel. Never `true` in production              |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | ✓ when hosted  | Without them uploads go to `/public/uploads` (local only)                            |
| `RESEND_API_KEY`, `EMAIL_FROM`                                                              | for real email | Without a key, emails are printed to the server log                                  |
| `OWNER_EMAIL`                                                                               | recommended    | Business inbox for new-order and enquiry notifications                               |

Secrets are only read on the server; nothing from PayFast, Cloudinary, Resend or Auth.js reaches the browser.

## 3. Testing PayFast in sandbox

1. Keep `PAYFAST_SANDBOX=true` and the sandbox credentials from `.env.example`.
2. Add packs to the cart → **Checkout** → **Pay with PayFast**. You'll be sent to `sandbox.payfast.co.za`. Use the sandbox wallet to complete the payment.
3. PayFast then calls our ITN endpoint `POST /api/payments/payfast/notify`. **PayFast can't reach `localhost`**, so to test the full loop locally:
   - run a tunnel, e.g. `npx ngrok http 3000` (or `cloudflared tunnel --url http://localhost:3000`)
   - set `NEXT_PUBLIC_SITE_URL` to the tunnel URL and restart
   - optionally set `PAYFAST_SKIP_IP_CHECK=true` if the tunnel hides PayFast's IP (turn it off afterwards)
4. The ITN handler verifies: ① the MD5 signature (with passphrase), ② the merchant ID, ③ that the request came from a PayFast host, ④ that the amount matches the order in our database, ⑤ PayFast's `/eng/query/validate` endpoint. Only then does it mark the order **PAID**, deduct stock in one transaction and email the reseller + owner. It's idempotent: repeat notifications are ignored.
5. Without a tunnel you can still test the rest of the flow: in the admin, open the order and set it to **Paid** manually.

**Going live:** put your live merchant ID/key/passphrase in the env, set `PAYFAST_SANDBOX=false`, then switch **Admin → Settings → Payments** to _Live_. (The admin switch can only force sandbox _on_; live keys never live in the database.)

## 4. Deploying to Cloudflare Workers

The site runs on **Cloudflare Workers** through the [OpenNext adapter](https://opennext.js.org/cloudflare) (`wrangler.jsonc`, `open-next.config.ts`). Use **Workers**, not Cloudflare Pages: Pages can't run the server parts (checkout, admin, PayFast ITN).

1. **Database:** create a Postgres database on **Neon** or **Supabase** and copy its connection string. Run the migrations and seed once from your machine:
   ```bash
   DATABASE_URL="postgres://…prod…" npx prisma migrate deploy
   DATABASE_URL="postgres://…prod…" ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run db:seed
   ```
2. **Create the Worker:** Cloudflare dashboard → **Workers & Pages → Create → Import a repository** → pick this GitHub repo.
   - Project / Worker name: `pretty-little-picks-website` (must match `name` in `wrangler.jsonc`)
   - Build command: `npm run build` (runs the OpenNext build, which runs `next build` inside it)
   - Deploy command: `npx wrangler deploy`
3. **Variables** (Worker → Settings):
   - **Build variables:** `NEXT_PUBLIC_SITE_URL` (it's baked into the build).
   - **Variables and Secrets (runtime):** everything else from section 2: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST=true`, `NEXT_PUBLIC_SITE_URL` again, PayFast keys, Cloudinary keys, Resend key, `OWNER_EMAIL`. Store keys and passwords as **Secret**.
4. **Image uploads need Cloudinary** on Cloudflare (Workers have no disk). Without the Cloudinary keys the admin upload shows an error.
5. Push to `main`: Cloudflare builds and deploys automatically. Then open **`/api/health`** on your site: it says whether the database and secrets are set up and, if not, exactly what to fix (pages show _“Something went a little wrong”_ until the database works). Then check `/sitemap.xml`, `/robots.txt` and do a sandbox payment end to end.

From your machine instead: `npx wrangler login`, then `npm run cf:deploy`. To test the Worker build locally: `npm run cf:preview` (put runtime variables in `.dev.vars`). `npm run build:next` is the plain Next.js build, for `npm start`.

**Plan:** use the **Workers Paid** plan ($5/month). The free plan's 3 MB size limit and 10 ms CPU limit are too small for this app (admin login alone runs bcrypt).

**Database tips:** pages read from Postgres on every request. A database close to South Africa / Europe keeps it fast. For more speed, put [Cloudflare Hyperdrive](https://developers.cloudflare.com/hyperdrive/) in front of Postgres and use its connection string as `DATABASE_URL`.

## 5. How the owner uses the admin (phone-friendly)

Go to **/admin** and sign in. The menu is under ☰ on a phone.

- **Dashboard:** today's paid orders, revenue this month, orders to pack, low-stock alerts and recent orders.
- **Products**
  - **Change stock on the go:** type the new number in the stock box and tap away; it saves straight away. Packs with colourways have one box per colour.
  - **Change status:** tap the status chip → _In stock_, _Out of stock_, _Coming soon_ or _Hidden / draft_. _In stock_ automatically shows **Low stock** when stock drops to the threshold in Settings.
  - **New / Edit:** name, price, MOQ, “what's inside” list, photos (drag & drop, drag to reorder, ★ = cover), colourways (colour, photo and stock each), SEO. A live preview of the product card shows on the right.
  - **Duplicate** creates a hidden copy to edit; **Delete** asks first (tip: _Hidden_ is safer).
- **Orders:** filter by status or search. Open an order to move it along **Awaiting payment → Paid → Packing → Shipped → Delivered** (or _Cancelled / Refunded_, which puts stock back). For _Shipped_, add the courier name and tracking number; the reseller gets an email. **Packing slip** opens a printable checklist. **WhatsApp** opens a chat with the reseller.
- **Resellers:** everyone who has ordered, with their order history.
- **Enquiries:** messages from the contact form. Reply by email, mark read, delete.
- **Settings:** announcement bar, the _Our Space, SABC 2_ feature (text + air date; it says “Watch on 17 Dec” before and “As seen on” after automatically), founder first name/photo/story, WhatsApp & socials, delivery fee + free-delivery threshold, low-stock threshold, the profit example, and PayFast sandbox/live.

### Founder privacy

Our founder is a minor. The site only ever shows a **first name** (or “our young founder” when the name is blank) and a photo the family chose; both can be changed or removed in **Settings** without code. All contact buttons go to the **business** WhatsApp/email. The admin account belongs to a parent or guardian.

## 6. Project structure

```
prisma/              schema, migrations, seed
public/brand         logo (png/webp/svg), mark, founder photo, app icons
public/products      pack photos + illustrated placeholders for packs without photos
scripts/             build-assets.mjs (sharp)
src/app/(site)       public pages: home, shop, product, story, resellers, contact, cart, checkout, track, legal
src/app/admin        login + (panel) dashboard, products, orders, customers, enquiries, settings
src/app/api          products, track, payments/[provider]/notify (ITN), auth, admin/upload
src/app/actions      server actions: checkout, contact, admin
src/components       layout, home, shop, product, checkout, admin, common, motion
src/lib              prisma, pricing/MOQ, orders, payments (PaymentProvider + PayFast), settings, email, upload, validation
src/store            Redux store, slices, RTK Query api, StoreProvider
src/theme            tokens (AA-checked), MUI theme, fonts
tests/unit, tests/e2e
```

## 7. Notes

- **Prices are never trusted from the browser.** Checkout re-prices every line, re-checks stock and MOQ on the server, and stores a price/name snapshot on each order item.
- **MOQ** is per product; colourways of the same product count together.
- **Colour contrast:** a few logo colours fail WCAG AA as text on white, so text uses slightly deeper shades (e.g. Candy Pink `#EC6A9C` → `#C93A76` for buttons and prices). `tests/unit/contrast.test.ts` checks every pair the UI uses. The logo colours are kept for decoration.
- **Third-party brands** that appear on some items in the product photos are not used anywhere in the site's own design.
- The **Terms, Privacy (POPIA), Returns and Delivery** pages are sensible starting templates. Please have them reviewed before launch.
- The Scrunchie and Perfume packs use illustrated placeholders until real photos are uploaded in the admin.
