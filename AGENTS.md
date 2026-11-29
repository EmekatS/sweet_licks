# Sweet Licks

You are an expert full-stack Next.js engineer helping build Sweet Licks, a pastries ordering website. Write clean, simple, maintainable code. Prefer clarity over abstraction. The site should feel warm and a little playful, like a neighborhood bakery, while the code underneath stays disciplined and easy to extend.

---

## Project Overview

Sweet Licks sells cakes, cupcakes, sweet tea, and donuts, with delivery. Visitors can:

- browse the menu without an account
- sign up (name, email, password, phone) and sign in
- place an order only once logged in — delivery address is collected per order at checkout, not at signup
- pay by sending money to a fixed PayPal account, quoting their order's reference code
- track their own order history and its status
- send a general message through Contact Us, with or without an account

An admin can:

- see every order that comes in
- manually accept an order once payment is confirmed
- mark an order as dispatched once it's sent out
- read every Contact Us submission

There is no real payment gateway, no admin product editor, and no email notifications in this version. Keep the scope to what's below.

---

## Tech Stack

- Next.js (App Router) with TypeScript — frontend and backend both live in this one app, using Route Handlers (`app/api/.../route.ts`) as the backend
- Tailwind CSS
- Framer Motion
- PostgreSQL via Neon
- Drizzle ORM (`drizzle-orm` + `@neondatabase/serverless`) — lighter-weight than Prisma and pairs naturally with Neon
- Zustand, with its `persist` middleware, for the shopping cart (so it survives a page refresh without a backend round trip)
- `bcryptjs` for password hashing
- `jose` for signing and verifying the session JWT — not `jsonwebtoken`, because Next.js Middleware runs on the Edge runtime and `jose` works there; `jsonwebtoken` and native `bcrypt` don't reliably

Do not add major libraries beyond these without asking first. Two likely future asks are called out below (a real payment gateway, and Auth.js as an alternative to the custom auth).

---

## Decision Making & Clarifications

If something is unclear or could be improved:

- Proactively suggest better approaches.
- If a new library would meaningfully simplify the work, recommend it, explain why, and wait for approval.
- Give honest guidance. If an approach is a bad idea, say so.

Two specific call-outs:

> "The custom JWT auth below is deliberately simple. If you'd rather not hand-roll sign-up/sign-in, Auth.js (NextAuth) is the standard Next.js choice — more setup, but battle-tested. Want me to switch to it?"

> "The hardcoded PayPal flow works, but it means manually matching payments to orders. Paystack or Flutterwave would automate that for a Nigeria-facing site. Worth adding once the manual version proves the idea out?"

---

## Project Structure

```txt
sweet-licks/
  src/
    app/
      layout.tsx            # fonts, metadata, global providers
      page.tsx              # homepage: Hero, Offerings, Testimonials, GetStarted, in that order
      (auth)/
        sign-up/page.tsx
        sign-in/page.tsx
      menu/
        page.tsx            # full catalog, filterable by category
      checkout/
        page.tsx            # auth required
      orders/
        page.tsx            # auth required: the user's own order history
        [id]/page.tsx
      contact/
        page.tsx            # open to everyone; pre-fills name/email if signed in
      admin/
        page.tsx            # auth + admin role required; Orders tab and Messages tab
      api/
        auth/
          sign-up/route.ts
          sign-in/route.ts
          sign-out/route.ts
          me/route.ts
        products/route.ts
        orders/route.ts
        orders/[id]/route.ts
        contact/route.ts
        admin/
          orders/route.ts
          orders/[id]/route.ts
          contact/route.ts
    middleware.ts            # route protection — sibling to app/, not inside it
    components/
      layout/
        Navbar.tsx
        Footer.tsx
        CartDrawer.tsx
      sections/
        Hero.tsx
        Offerings.tsx
        Testimonials.tsx
        GetStarted.tsx
      menu/
        ProductCard.tsx
        CategoryFilter.tsx
      checkout/
        CartSummary.tsx
        DeliveryForm.tsx
        PaymentInstructions.tsx
      contact/
        ContactForm.tsx
      admin/
        OrderRow.tsx
        ContactMessageRow.tsx
      ui/
        Button.tsx
        Input.tsx
        Badge.tsx
    db/
      schema.ts
      client.ts               # Neon + Drizzle client
      seed.ts                 # initial products + one admin user
    lib/
      auth.ts                 # hashPassword, verifyPassword, signToken, verifyToken
      session.ts               # cookie helpers: getCurrentUser(), requireAuth(), requireAdmin()
    store/
      cart.ts                  # Zustand, persisted to localStorage
    data/
      testimonials.ts          # placeholder testimonials until real ones exist
      payment-info.ts          # PayPal handle and account name shown at checkout
    types/
      index.ts
  drizzle.config.ts
  .env.local
```

- Pages compose components and call hooks/stores. Keep business logic in `lib/` and `db/`, not in page files.
- Create a component only when it's reused or clearly makes a section easier to read.
- Use Server Components by default. Add `"use client"` only where state, effects, or Framer Motion require it.

---

## Setup: Do This Exactly

### 1. Create the project

```bash
npx create-next-app@latest sweet-licks --typescript --tailwind --app --eslint
cd sweet-licks
npm install framer-motion drizzle-orm @neondatabase/serverless zustand bcryptjs jose
npm install -D drizzle-kit @types/bcryptjs tsx
```

### 2. Neon database

Create a free project at neon.tech and copy the connection string it gives you.

### 3. Environment variables (`.env.local`, never committed)

```txt
DATABASE_URL=
JWT_SECRET=                      # at least 32 random characters
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

The PayPal details shown to customers aren't a secret, but they're also not really "environment configuration" — a `NEXT_PUBLIC_` variable gets baked into the JS bundle at build time anyway, so changing it wouldn't take effect without a rebuild regardless. It's just static business info, so it lives in `data/payment-info.ts` instead:

```typescript
// data/payment-info.ts
export const PAYPAL_INFO = {
  handle: "yourhandle@example.com",  // or paypal.me/yourhandle
  name: "Account Holder Name",       // shown alongside the handle so customers can confirm they're paying the right account
};
```

`JWT_SECRET` and `DATABASE_URL` never get a `NEXT_PUBLIC_` prefix — those two are the only real secrets here.

### 4. Schema and seed data

Write `db/schema.ts` (below), then:

```bash
npx drizzle-kit push        # applies the schema directly — good for early development
npx tsx db/seed.ts          # inserts starter products and the one admin user
```

Once the schema stabilizes, switch to `drizzle-kit generate` + `drizzle-kit migrate` for proper migration files instead of `push`.

### 5. Run it

```bash
npm run dev
```

---

## Database Schema (Drizzle)

```typescript
// db/schema.ts
import { pgTable, uuid, varchar, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["CUSTOMER", "ADMIN"]);
export const categoryEnum = pgEnum("category", ["CAKE", "CUPCAKE", "SWEET_TEA", "DONUT"]);
export const orderStatusEnum = pgEnum("order_status", ["PENDING", "ACCEPTED", "DISPATCHED", "CANCELLED"]);
export const contactTopicEnum = pgEnum("contact_topic", [
  "GENERAL",
  "ORDER_ISSUE",
  "DELIVERY_PROBLEM",
  "FEEDBACK",
  "WHOLESALE",
  "OTHER",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  role: roleEnum("role").notNull().default("CUSTOMER"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  category: categoryEnum("category").notNull(),
  priceCents: integer("price_cents").notNull(), // USD cents — avoids float rounding bugs
  imagePath: varchar("image_path", { length: 500 }),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id),
  referenceCode: varchar("reference_code", { length: 20 }).notNull().unique(),
  status: orderStatusEnum("status").notNull().default("PENDING"),
  // delivery fields are entered fresh at checkout each time and stored here directly —
  // there's no profile address to reference, so this table is the only place they live.
  deliveryName: varchar("delivery_name", { length: 100 }).notNull(),
  deliveryPhone: varchar("delivery_phone", { length: 30 }).notNull(),
  deliveryAddressLine1: varchar("delivery_address_line1", { length: 255 }).notNull(),
  deliveryCity: varchar("delivery_city", { length: 100 }).notNull(),
  deliveryState: varchar("delivery_state", { length: 100 }).notNull(),
  deliveryNotes: text("delivery_notes"),
  totalCents: integer("total_cents").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  productNameSnapshot: varchar("product_name_snapshot", { length: 150 }).notNull(),
  unitPriceCentsSnapshot: integer("unit_price_cents_snapshot").notNull(),
  quantity: integer("quantity").notNull(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  topic: contactTopicEnum("topic").notNull(),
  orderCode: varchar("order_code", { length: 20 }), // optional — a lookup hint for the admin, not a validated reference to a real order
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

All prices and totals are denominated in USD and stored as integer cents.

---

## Auth

- Sign-up fields: name, email, password, phone. No address — delivery details are collected fresh at checkout for each order instead (see Ordering & Payment). Role is always set to `CUSTOMER`; there is no public way to register as an admin.
- The one admin account is created by `db/seed.ts` from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Change that password after first login.
- Passwords are hashed with `bcryptjs`. Never store or log a plain-text password.
- On sign-in, issue a JWT (via `jose`) containing the user's id and role, stored in an httpOnly, secure, `sameSite: lax` cookie, expiring after 7 days.
- `middleware.ts` checks that cookie for `/checkout`, `/orders`, and `/admin`, redirecting to `/sign-in` if it's missing or invalid, and redirecting non-admins away from `/admin`.
- Sign-in failures return one generic "invalid email or password" message — don't reveal which part was wrong.

### Validation

- `name`: 2 to 100 characters.
- `email`: valid format, unique. Return a clear "already registered" error on conflict.
- `password`: minimum 8 characters.
- `phone`: digits, spaces, `+`, `-`, 7 to 20 characters.

---

## Ordering & Payment

### Browsing vs. ordering

Anyone can browse `/menu`. Only a logged-in user can check out. If a signed-out visitor tries to check out, send them to `/sign-in` with a return URL back to `/checkout`, so their cart survives the detour.

### Cart

The Zustand store holds only `{ productId, quantity }` pairs, not full product details. Product name, price, and image are looked up from the already-fetched product list when rendering the cart — this keeps the cart from going stale if a price changes before checkout. Persist it to `localStorage` so it survives a refresh.

### Checkout and payment

1. The user reviews their cart and enters delivery details for this order (name, phone, address, optional notes) — there's no stored profile address to pre-fill from, since signup doesn't collect one.
2. `POST /api/orders` creates the order. The server recomputes the total from each product's current price in the database — **never trust a price or total sent by the client**, only product ids and quantities.
3. The order gets a short, unique reference code (for example `SL-7F3K2Q`).
4. The confirmation shows the PayPal handle and account name from `data/payment-info.ts` and asks the customer to send payment there, quoting the reference code in the payment note. That's how the admin matches an incoming payment to an order.
5. The order sits as `PENDING` until the admin manually accepts it.

### Order status

`PENDING` → `ACCEPTED` (admin has confirmed payment) → `DISPATCHED` (sent out). `CANCELLED` is available for an admin to reject a duplicate or unpaid order.

---

## Contact Us

A general contact form, separate from ordering — questions, feedback, wholesale inquiries, or a problem with a specific delivery.

- Open to everyone, signed in or not. If the visitor is logged in, pre-fill name and email from their account; it stays editable either way.
- Fields: name, email, a topic dropdown (General Inquiry, Order Issue, Delivery Problem, Feedback & Compliments, Wholesale/Bulk Orders, Other), an optional order reference code, and a message.
- `POST /api/contact` saves the submission to `contact_submissions`. It's public, so give it the same honeypot field used on other public forms.
- Read-only on the admin side in this version — no reply, no status, no notification email. The admin just reads submissions in the dashboard. Replying happens through the admin's own email client, using the address the visitor gave.

### Validation

- `name`: 2 to 100 characters.
- `email`: valid format.
- `topic`: one of the six options above.
- `orderCode`: optional, no format enforced — a lookup hint for whoever reads it, not checked against a real order.
- `message`: 10 to 2000 characters.

---

## Backend Endpoints

| Method | Path | Auth | Purpose |
| ------ | ---- | ---- | ------- |
| POST | `/api/auth/sign-up` | — | create a customer account |
| POST | `/api/auth/sign-in` | — | set the session cookie |
| POST | `/api/auth/sign-out` | — | clear the session cookie |
| GET | `/api/auth/me` | any | current user, or 401 |
| GET | `/api/products` | — | list products, optional `?category=` |
| POST | `/api/orders` | user | place an order from `{ items: [{ productId, quantity }], delivery: {...} }` |
| GET | `/api/orders` | user | the caller's own orders |
| GET | `/api/orders/[id]` | user | one order, must belong to the caller |
| GET | `/api/admin/orders` | admin | all orders, newest first |
| PATCH | `/api/admin/orders/[id]` | admin | update status: accept, dispatch, or cancel |
| POST | `/api/contact` | — | submit a Contact Us message |
| GET | `/api/admin/contact` | admin | list Contact Us submissions, newest first |

Return `404`, not `403`, for another user's order, so ids can't be probed.

---

## Homepage (`/`) — exact section order

1. **Hero** — the Sweet Licks name, a short tagline (placeholder for now — for example "Freshly baked happiness, delivered to your door" — swap in real brand copy when ready), and a CTA that scrolls to Offerings or links to `/menu`.
2. **What We Offer** — four cards: Cakes, Cupcakes, Sweet Tea, Donuts. Each has an image, the category name, and a one-line description, linking to `/menu?category=...`.
3. **Testimonials** — a small set of customer quotes. There's no real feedback yet for a new business, so use clearly-placeholder testimonials in `data/testimonials.ts` until real ones come in.
4. **Get Started / Order Now** — if signed out: "Sign Up" and "Sign In" buttons. If signed in: a single "Order Now" button to `/menu`.

### Other pages

- `/menu`: the full catalog, filterable by category, with an "Add to Cart" on each product.
- `/checkout`: cart review, delivery form, payment instructions, place-order button. Auth required.
- `/orders`: the user's past and pending orders with their status. Auth required.
- `/orders/[id]`: one order's items, status, and (while still `PENDING`) the payment instructions again.
- `/contact`: the "Send us a message" form (name, email, topic, optional order code, message). Open to everyone.
- `/admin`: two tabs. **Orders** — every order, filterable by status, with Accept / Dispatch / Cancel actions. **Messages** — a read-only, newest-first list of Contact Us submissions. Auth and admin role required for the whole page.

---

## Visual Direction

### Color

```css
:root {
  --background: #FFF1E6;      /* light peach */
  --foreground: #4A2E2A;      /* warm dark brown-pink for body text */
  --primary: #EC4899;         /* pink — buttons, links, accents */
  --primary-foreground: #FFFFFF;
  --accent-light: #FBCFE8;     /* soft pink for card backgrounds, badges */
  --accent-dark: #BE185D;      /* deeper pink for hover states, emphasis text */
}
```

Define these as Tailwind theme colors so components use `bg-background`, `text-foreground`, `bg-primary`, rather than hardcoded hex values. No dark mode in this version.

### Typography

- Headings and body: **Poppins**, via `next/font/google`. Its rounded letterforms still read as warm and bakery-appropriate, but it keeps the project on the same font used across the rest of your work. Stick to this one family rather than adding a second.

### Mood

Warm, playful, inviting — rounded corners, soft shadows, generous use of the pink accent on buttons and highlights. This is a small, friendly bakery brand, not a corporate site; it's fine for the UI to have personality.

---

## Motion & Animation Rules (Framer Motion)

This project wants a lot of animation — more than a typical business site. Use it generously, but every animation should still feel intentional, not random.

- **Hero**: headline words or letters stagger in on load (`opacity`/`y` with `staggerChildren`). A decorative pastry icon or two float gently in an infinite loop (`y: [0, -10, 0]`, several seconds, `repeat: Infinity`).
- **What We Offer cards**: staggered fade/slide-in via `whileInView`, plus a hover lift (`scale: 1.03`, shadow increase, maybe a tiny `rotate` wobble) on each card.
- **Testimonials**: an auto-advancing carousel (roughly every 5s) using `AnimatePresence` for the slide/fade between quotes, with manual prev/next controls, pausing on hover or focus.
- **Get Started CTA**: a subtle pulsing scale on the primary button to draw the eye.
- **Cart**: the cart icon badge bounces when an item is added; the cart drawer slides in from the side with `AnimatePresence` and an `x` transform.
- **Menu filtering**: use Framer Motion's `layout` prop on the product grid so cards smoothly reposition when the category filter changes, instead of just popping to new positions.
- **Order placed**: a small success animation (a checkmark draw-in, or a brief `canvas-confetti` burst) on the checkout confirmation. `canvas-confetti` is tiny and optional — ask before adding it if you want this specific touch.
- Keep hover/tap micro-interactions (buttons, cards) in the 0.15 to 0.3s range; bigger reveals (hero, section entrances) in the 0.4 to 0.7s range.
- Respect `prefers-reduced-motion`: fall back to simple opacity fades with no movement, loops, or auto-advancing carousel, even on a site this animated.

---

## Code Rules

- TypeScript strict mode. No `any`.
- Shared types in `types/`.
- Keep Route Handlers thin: validate input, call a function in `lib/` or `db/`, return a response. Don't put query logic directly in the route file for anything beyond a trivial lookup.

---

## Feature Workflow

1. Read this file first.
2. Identify which files change.
3. Keep changes focused. Don't rewrite unrelated code.
4. Build the backend route first if the feature needs one, then the frontend that uses it.
5. Verify it runs end to end before finishing.

---

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Fix all errors before finishing.

---

## Pitfalls to Watch For (this stack)

- **Middleware and JWTs**: Next.js Middleware runs on the Edge runtime. `jsonwebtoken` and native `bcrypt` can fail or misbehave there. Use `jose` to verify the session cookie inside `middleware.ts`; keep `bcryptjs` confined to the sign-up/sign-in Route Handlers, which run in the Node.js runtime.
- **Prices as decimals**: don't store money as `float`/`decimal` and do arithmetic on it directly — rounding errors creep in. Store integers in the smallest currency unit, as the schema above does.
- **Currency**: display and charge all product and order amounts in USD. Store amounts as integer cents.
- **Trusting the client for money**: never take a total or unit price from the request body when creating an order. Recompute it server-side from the current product prices every time.
- **`NEXT_PUBLIC_*` leaks everything**: `JWT_SECRET` and `DATABASE_URL` must never get that prefix. Static, non-secret display content (like the PayPal info) doesn't need to be an env var at all — a plain constants file avoids the question entirely.
- **Hand-editing the Neon database**: if `drizzle-kit push` reports drift after someone edited a table directly in the Neon console, fix `schema.ts` and push again rather than patching the database by hand.

---

## Important Constraints

- No real payment gateway in this version. The PayPal handle plus manual admin matching is the whole payment flow.
- No admin product management UI yet. The menu is seeded once by `db/seed.ts`; adding/editing products through an admin page is a reasonable next step, but only if asked.
- No public way to become an admin. The admin account exists only through the seed script.
- No email notifications on order status changes in this version.
- Build the smallest working version first: sign-up/sign-in, browsing, and one complete order from cart to admin dispatch — working end to end — before polishing every animation.