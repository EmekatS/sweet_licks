<div align="center">
  <img src="public/images/auth/logo.png" alt="Sweet Licks Bakery" width="420" />
  <h1>Sweet Licks</h1>
  <p>Bakery favorites, ready to order.</p>
</div>

Sweet Licks is an online bakery storefront for browsing cakes, cupcakes, sweet tea, and donuts. Customers can build a cart, place an order, send payment manually through PayPal, and follow order status. Admins can confirm orders and review customer messages.

<div align="center">
  <img src="public/images/products/burnt-basque-cheescake.jpg" alt="Burnt Basque Cheesecake" width="190" />
  <img src="public/images/products/brown-sugar-boba-cupcake.jpg" alt="Brown Sugar Boba Cupcake" width="190" />
  <img src="public/images/products/biscoff-cream-filled-donut.jpg" alt="Biscoff Cream-Filled Donut" width="190" />
  <img src="public/images/products/brown-sugar-boba-milk-tea.jpg" alt="Brown Sugar Boba Milk Tea" width="190" />
</div>

## What the app does

- **Browse the menu:** view products by category and add available treats to a persistent cart.
- **Place orders:** sign in, confirm delivery details, and submit an order priced from the current catalog.
- **Track orders:** view order history, payment instructions, and status updates.
- **Contact the bakery:** send a message without needing an account.
- **Manage orders:** admins can review orders, update their status, and read contact messages.

Payment is a manual PayPal flow. There is no payment gateway, product editor, or email notification service.

## Built with

- Next.js App Router, React, and TypeScript
- Tailwind CSS and Framer Motion
- Neon PostgreSQL with Drizzle ORM
- Zustand for the persisted cart
- `jose` for signed sessions and `bcryptjs` for password hashing
- Vercel for hosting and Preview deployments

## Run locally

### Requirements

- Node.js 20.9 or newer
- npm
- A Neon database or branch reserved for development/testing

### Setup

1. Install the locked dependencies:

   ```bash
   npm ci
   ```

2. Create `.env.local` from `.env.example` if it does not already exist. Preserve an existing `.env.local` unless you intentionally want to change the database it targets. Keep the file private and never commit it.

   - `DATABASE_URL`: Neon connection string for a test database.
   - `JWT_SECRET`: unique random secret of at least 32 characters. Generate one with:

     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
     ```

   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: required only when running the seed script. Use unique test credentials.

3. Apply the schema and seed the catalog plus admin account:

   ```bash
   npm run db:push
   npm run db:seed
   ```

   Seeding updates existing catalog entries and resets the seeded admin password to `ADMIN_PASSWORD`. Only run it against a database where that is intended.

4. Run checks, build, and start the development server:

   ```bash
   npm run check
   npm run build
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

## Test on Vercel

Use a **Preview deployment** and a separate, empty Neon test database. Do not connect test deployments to production data.

1. Import the Git repository into Vercel. Keep the project root at the repository root and use the detected Next.js settings:
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: Next.js default
   - Node.js: 20.9 or newer
2. Set `DATABASE_URL` and `JWT_SECRET` in Vercel's **Preview** environment only. Use the test database URL and a unique random secret. Never use a `NEXT_PUBLIC_` prefix for either value.
3. Prepare a separate local environment file for the Preview database:

   ```powershell
   Copy-Item .env.example .env.preview.local
   ```

   Fill it with the test database URL, a unique secret, and test admin credentials. Then create the schema and seed the test data:

   ```bash
   npm run db:push:preview
   npm run db:seed:preview
   ```

   Preview-specific commands read `.env.preview.local`; the ordinary database commands read `.env.local`. Admin credentials are needed for seeding but not for Vercel runtime after the admin account exists.
4. Push the test branch to the Git repository connected to Vercel. Vercel will build and publish a Preview URL.
5. Smoke-test the Preview URL: browse products, create and sign into a test customer account, send a contact message, place an order, and sign in as the test admin to review it.

## Project checks

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run check` | Run lint and typecheck |
| `npm run build` | Create the optimized Next.js build |

There is no automated end-to-end test suite configured yet.

## Before taking real orders

- Replace the placeholder PayPal handle and account name in `src/data/payment-info.ts`, and verify the details before accepting payments.
- Add and verify abuse protection for public sign-up, sign-in, and contact endpoints before exposing the app to untrusted traffic.
- Use a separate production database and production-only `DATABASE_URL` and `JWT_SECRET` values.
- Apply reviewed database migrations in production. `db:push` is for early development/testing, not production schema management.
- Keep `ADMIN_EMAIL` and `ADMIN_PASSWORD` out of Vercel runtime settings unless there is a specific operational need; they are used by the seed script to create or update the admin account.
