# TechLab

Frontend: Next.js 14 + Tailwind CSS (this folder).
Backend: `server/` – Node.js, Express, Prisma + MySQL, JWT, Cheerio, Playwright, BullMQ + Redis, Razorpay.

## Run locally

1. Start MySQL and Redis: `cd server && docker compose up -d`
2. Backend:
   ```
   cd server
   cp .env.example .env        # fill in JWT_SECRET and Razorpay keys
   npm install
   npx playwright install chromium
   npm run db:push && npm run db:seed
   npm run make-admin -- you@email.com YourPassword123   # creates (or promotes) the admin
   npm run dev                 # API on :4000, includes the background worker
   ```
3. Frontend (project root):
   ```
   cp .env.local.example .env.local
   npm install && npm run dev  # http://localhost:3000
   ```

## How it works

- **Auth**: `/api/auth/register|login|me`. JWT in the `Authorization` header. One active session per account (latest login wins).
- **Plans**: `server/prisma/seed.js` (daily, monthly, yearly; prices in paise). New users get `FREE_CREDITS`.
- **Payments**: Razorpay Orders. `/api/payments/order` creates the order, checkout runs in the browser, `/api/payments/verify` checks the signature and activates the plan. `/api/payments/webhook` (set the same secret in the Razorpay dashboard, events `payment.captured` and `order.paid`) is a backup. Buying again extends the current plan.
- **Web Email Finder**: `POST /api/finder/jobs` queues a BullMQ job. The worker fetches pages with Cheerio, follows contact/about links, and falls back to Playwright for JavaScript-only pages. Free users spend 1 credit per website read; paid users are unlimited up to their per-search limit.
- **Safety**: private and local addresses are blocked (SSRF guard), per-user rate limits, Helmet, input validation with zod.

## Before going live

Use HTTPS, restrict `CLIENT_URL`, add Terms and a refund policy, and respect the sites you read (robots.txt, local email and privacy laws such as GDPR and CAN-SPAM). Rename the business in `lib/site.js`.

Set `RUN_WORKER=false` in `server/.env` only if you want to run the worker as a separate process with `npm run worker`. Searches that were saved while no worker was running are re-queued automatically on start.

## Admin

Sign in with the admin account and open `/admin` (an Admin link also appears in the header). Tabs: overview stats, users (search, edit credits, grant a plan, block, make admin), payments, searches and plan pricing. After updating from an older version run `npm run db:push` in `server/` once to add the role and blocked fields.

## Deploy on Vercel (two projects, same repo)

Note: Vercel's free Hobby plan is for personal, non-commercial use. A site that takes payments needs the Pro plan.

1. **Database**: create a free MySQL-compatible database (for example TiDB Cloud). From `server/`, with `DATABASE_URL` set in a local `.env`, run `npm run db:push`, `npm run db:seed` and `npm run make-admin -- you@email.com Password123`.
2. **API project**: import the repo in Vercel, set **Root Directory** to `server`, Framework "Other". Add the variables from `server/.env.vercel.example`. Deploy, then open `/health` on the new URL.
3. **Website project**: import the same repo again with Root Directory `./` (Next.js). Add `NEXT_PUBLIC_API_URL` = the API project's URL. Deploy.
4. Set the API's `CLIENT_URL` to the website URL (comma-separate several), then redeploy the API.
5. Razorpay webhook: `https://<api-url>/api/payments/webhook`.

On Vercel the search runs inside the API function (no Redis, no worker) and JavaScript-only pages are not rendered, because Chromium cannot run there. A search stops after about 4 minutes and the sites it did not reach are marked as skipped.
