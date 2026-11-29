import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["CUSTOMER", "ADMIN"]);
export const categoryEnum = pgEnum("category", [
  "CAKE",
  "CUPCAKE",
  "SWEET_TEA",
  "DONUT",
]);
export const orderStatusEnum = pgEnum("order_status", [
  "PENDING",
  "ACCEPTED",
  "DISPATCHED",
  "CANCELLED",
]);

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
  // Delivery details are entered at checkout and stored on each order, never on
  // the user profile.
  role: roleEnum("role").notNull().default("CUSTOMER"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 150 }).notNull(),
  description: text("description"),
  category: categoryEnum("category").notNull(),
  priceCents: integer("price_cents").notNull(),
  imagePath: varchar("image_path", { length: 500 }),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  referenceCode: varchar("reference_code", { length: 20 }).notNull().unique(),
  status: orderStatusEnum("status").notNull().default("PENDING"),
  deliveryName: varchar("delivery_name", { length: 100 }).notNull(),
  deliveryPhone: varchar("delivery_phone", { length: 30 }).notNull(),
  deliveryAddressLine1: varchar("delivery_address_line1", {
    length: 255,
  }).notNull(),
  deliveryCity: varchar("delivery_city", { length: 100 }).notNull(),
  deliveryState: varchar("delivery_state", { length: 100 }).notNull(),
  deliveryNotes: text("delivery_notes"),
  totalCents: integer("total_cents").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  productNameSnapshot: varchar("product_name_snapshot", {
    length: 150,
  }).notNull(),
  unitPriceCentsSnapshot: integer("unit_price_cents_snapshot").notNull(),
  quantity: integer("quantity").notNull(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  topic: contactTopicEnum("topic").notNull(),
  orderCode: varchar("order_code", { length: 20 }),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
