import { randomBytes, randomUUID } from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { orderItems, orders, products, users } from "@/db/schema";
import type {
  AdminOrder,
  CreateOrderInput,
  CreatedOrder,
  DeliveryDetails,
} from "@/types";

const MAX_QUANTITY = 99;
const MAX_POSTGRES_INTEGER = 2_147_483_647;

export class InvalidOrderError extends Error {
  readonly status = 400;

  constructor(message: string) {
    super(message);
    this.name = "InvalidOrderError";
  }
}

export class UnavailableProductError extends Error {
  readonly status = 409;

  constructor() {
    super("One or more treats are no longer available. Refresh your cart and try again.");
    this.name = "UnavailableProductError";
  }
}

export type OrderHistoryEntry = {
  id: string;
  referenceCode: string;
  status: "PENDING" | "ACCEPTED" | "DISPATCHED" | "CANCELLED";
  totalCents: number;
  createdAt: Date;
  deliveryName: string;
  deliveryPhone: string;
  deliveryAddressLine1: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryNotes: string | null;
  items: {
    id: string;
    name: string;
    quantity: number;
    unitPriceCents: number;
  }[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(
  value: unknown,
  field: string,
  minLength: number,
  maxLength: number,
  optional = false,
): string {
  if (value === undefined && optional) {
    return "";
  }

  if (typeof value !== "string") {
    throw new InvalidOrderError(`${field} is required.`);
  }

  const text = value.trim();

  if ((!optional && text.length < minLength) || text.length > maxLength) {
    const requirement = optional
      ? `no more than ${maxLength}`
      : `between ${minLength} and ${maxLength}`;
    throw new InvalidOrderError(`${field} must be ${requirement} characters.`);
  }

  return text;
}

function parseDelivery(value: unknown): DeliveryDetails {
  if (!isRecord(value)) {
    throw new InvalidOrderError("Delivery details are required.");
  }

  const name = readText(value.name, "Recipient name", 2, 100);
  const phone = readText(value.phone, "Phone number", 7, 20);
  const addressLine1 = readText(value.addressLine1, "Street address", 1, 255);
  const city = readText(value.city, "City", 1, 100);
  const state = readText(value.state, "State", 1, 100);
  const notes = readText(value.notes, "Delivery notes", 0, 1000, true);

  if (!/^[\d+\-\s]+$/.test(phone)) {
    throw new InvalidOrderError(
      "Phone number may contain only digits, spaces, +, and -.",
    );
  }

  return { name, phone, addressLine1, city, state, notes };
}

function parseItems(value: unknown): CreateOrderInput["items"] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
    throw new InvalidOrderError("Add at least one treat to your order.");
  }

  const ids = new Set<string>();
  const items = value.map((entry) => {
    if (!isRecord(entry)) {
      throw new InvalidOrderError("Each cart item must include a product and quantity.");
    }

    const { productId, quantity } = entry;

    if (
      typeof productId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        productId,
      ) ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY ||
      ids.has(productId)
    ) {
      throw new InvalidOrderError(
        "Your cart contains an invalid product or quantity. Please review it and try again.",
      );
    }

    ids.add(productId);
    return { productId, quantity };
  });

  return items;
}

export function parseCreateOrderInput(value: unknown): CreateOrderInput {
  if (!isRecord(value)) {
    throw new InvalidOrderError("Order details are required.");
  }

  return {
    items: parseItems(value.items),
    delivery: parseDelivery(value.delivery),
  };
}

export async function createOrder(
  userId: string,
  input: CreateOrderInput,
): Promise<CreatedOrder> {
  const productIds = input.items.map((item) => item.productId);
  const currentProducts = await db
    .select({
      id: products.id,
      name: products.name,
      priceCents: products.priceCents,
    })
    .from(products)
    .where(
      and(inArray(products.id, productIds), eq(products.isAvailable, true)),
    );

  if (currentProducts.length !== input.items.length) {
    throw new UnavailableProductError();
  }

  const productsById = new Map(currentProducts.map((product) => [product.id, product]));
  const items = input.items.map((item) => {
    const product = productsById.get(item.productId);

    if (!product) {
      throw new UnavailableProductError();
    }

    return {
      productId: product.id,
      productNameSnapshot: product.name,
      unitPriceCentsSnapshot: product.priceCents,
      quantity: item.quantity,
    };
  });

  const totalCents = items.reduce(
    (total, item) => total + item.unitPriceCentsSnapshot * item.quantity,
    0,
  );

  if (
    !Number.isSafeInteger(totalCents) ||
    totalCents < 1 ||
    totalCents > MAX_POSTGRES_INTEGER
  ) {
    throw new InvalidOrderError("The order total is outside the supported range.");
  }

  const id = randomUUID();
  const referenceCode = `SL-${randomBytes(4).toString("hex").toUpperCase()}`;
  const delivery = input.delivery;

  await db.batch([
    db.insert(orders).values({
      id,
      userId,
      referenceCode,
      deliveryName: delivery.name,
      deliveryPhone: delivery.phone,
      deliveryAddressLine1: delivery.addressLine1,
      deliveryCity: delivery.city,
      deliveryState: delivery.state,
      deliveryNotes: delivery.notes || null,
      totalCents,
    }),
    db.insert(orderItems).values(
      items.map((item) => ({
        ...item,
        orderId: id,
      })),
    ),
  ]);

  return {
    id,
    referenceCode,
    totalCents,
    status: "PENDING",
  };
}

export async function getOrderHistory(
  userId: string,
): Promise<OrderHistoryEntry[]> {
  const userOrders = await db
    .select({
      id: orders.id,
      referenceCode: orders.referenceCode,
      status: orders.status,
      totalCents: orders.totalCents,
      createdAt: orders.createdAt,
      deliveryName: orders.deliveryName,
      deliveryPhone: orders.deliveryPhone,
      deliveryAddressLine1: orders.deliveryAddressLine1,
      deliveryCity: orders.deliveryCity,
      deliveryState: orders.deliveryState,
      deliveryNotes: orders.deliveryNotes,
    })
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));

  if (userOrders.length === 0) {
    return [];
  }

  const orderIds = userOrders.map((order) => order.id);
  const allItems = await db
    .select({
      id: orderItems.id,
      orderId: orderItems.orderId,
      name: orderItems.productNameSnapshot,
      quantity: orderItems.quantity,
      unitPriceCents: orderItems.unitPriceCentsSnapshot,
    })
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderIds));
  const itemsByOrder = new Map<string, OrderHistoryEntry["items"]>();

  for (const item of allItems) {
    const items = itemsByOrder.get(item.orderId) ?? [];
    items.push({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
    });
    itemsByOrder.set(item.orderId, items);
  }

  return userOrders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id) ?? [],
  }));
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const rows = await db
    .select({
      id: orders.id,
      referenceCode: orders.referenceCode,
      customerName: users.name,
      customerEmail: users.email,
      status: orders.status,
      totalCents: orders.totalCents,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .innerJoin(users, eq(orders.userId, users.id))
    .orderBy(desc(orders.createdAt));

  return rows;
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: "ACCEPTED" | "DISPATCHED" | "CANCELLED",
): Promise<AdminOrder | null> {
  const [order] = await db
    .update(orders)
    .set({ status, updatedAt: new Date() })
    .where(eq(orders.id, orderId))
    .returning({
      id: orders.id,
      referenceCode: orders.referenceCode,
      status: orders.status,
      totalCents: orders.totalCents,
      createdAt: orders.createdAt,
      userId: orders.userId,
    });

  if (!order) {
    return null;
  }

  const [customer] = await db
    .select({ name: users.name, email: users.email })
    .from(users)
    .where(eq(users.id, order.userId))
    .limit(1);

  return {
    id: order.id,
    referenceCode: order.referenceCode,
    customerName: customer?.name ?? "Unknown customer",
    customerEmail: customer?.email ?? "",
    status: order.status,
    totalCents: order.totalCents,
    createdAt: order.createdAt,
  };
}
