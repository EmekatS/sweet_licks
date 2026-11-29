# Sweet Licks

Sweet Licks is a Next.js bakery storefront with a PostgreSQL database on Neon. The app uses the Next.js App Router, Route Handlers, Drizzle ORM, and Vercel-compatible server rendering.

## Requirements

- Node.js 20.9 or newer
- npm
- A dedicated Neon database or branch for testing

## Local setup

1. Install the locked dependencies:

   ```bash
   npm ci
   ```

2. Create `.env.local` from `.env.example`, then fill in the values. Keep `.env.local` private and never commit it.

   - `DATABASE_URL`: Neon connection string for the isolated test database.
   - `JWT_SECRET`: random secret with at least 32 characters. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: required only when running the seed script. Use unique test credentials.

3. Apply the current Drizzle schema to the empty test database and seed products plus the admin account:

   ```bash
   npm run db:push
   npm run db:seed
   ```

   `db:seed` updates the catalog and admin account when they already exist. Running it resets the admin password to `ADMIN_PASSWORD`; do not run it against a database whose admin credentials should be preserved.

4. Run checks and start the development server:

   ```bash
   npm run check
   npm run build
   npm run dev
   ```

## Vercel Preview deployment

Use Preview deployments for testing. Do not point test deployments at a production database.

1. Create a separate, empty Neon project or branch for Preview testing. Do not use a branch containing production customer or order data.
2. Import this Git repository into Vercel. Keep the project root at the repository root and use the detected Next.js framework settings:
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: leave the Next.js default
   - Node.js version: 20.9 or newer
3. In the Vercel project settings, add `DATABASE_URL` and `JWT_SECRET` to the **Preview** environment only. Use the test Neon connection string and a unique random JWT secret. These values are server-only; do not prefix them with `NEXT_PUBLIC_`.
4. Before testing sign-in or ordering, make a separate local env file for the Preview database so setup commands cannot accidentally target the database in `.env.local`:

   ```powershell
   Copy-Item .env.example .env.preview.local
   ```

   Put the isolated test database URL, a unique JWT secret, and unique test admin credentials in `.env.preview.local`. Apply the schema and seed with:

   ```bash
   npm run db:push:preview
   npm run db:seed:preview
   ```

   These commands use `.env.preview.local`; the ordinary `db:push` and `db:seed` commands use `.env.local`. The seed updates the admin password on every run. Admin credentials are not required as Vercel runtime variables after the account has been created.
5. Push the test branch to the connected Git repository. Vercel will build and create a Preview URL. Check the build logs if the deployment fails.
6. Smoke-test the Preview URL: browse the menu, create and sign into a test account, submit a test contact message, place a test order, and sign in to the seeded test admin account to review it.

## Checks

- `npm run lint` runs ESLint.
- `npm run typecheck` runs TypeScript without emitting files.
- `npm run check` runs lint and typecheck.
- `npm run build` creates the production build and runs Next.js build-time checks.

There is no automated end-to-end test suite configured yet.

## Before accepting real customers or payments

- The PayPal handle and account name in `src/data/payment-info.ts` are placeholders. The current checkout is a manual confirmation flow, not a payment integration; do not accept real payments until those details are deliberately configured and verified.
- Add and verify abuse protection for public sign-up, sign-in, and contact endpoints before exposing the app to untrusted traffic.
- Use a separate production Neon database, set production-only `DATABASE_URL` and `JWT_SECRET` values in Vercel, and apply reviewed database migrations. `db:push` is intended for the isolated test database during early development, not as a production migration strategy.
- Do not add `ADMIN_EMAIL` or `ADMIN_PASSWORD` to Vercel runtime settings unless there is a specific operational need. The seed script uses them only to create/update the database admin account.
