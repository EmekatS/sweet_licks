import { count, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { orders, users } from "@/db/schema";

export async function getAccountSummary(userId: string) {
  const [[user], [orderSummary]] = await Promise.all([
    db
      .select({ createdAt: users.createdAt })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1),
    db
      .select({ orderCount: count() })
      .from(orders)
      .where(eq(orders.userId, userId)),
  ]);

  if (!user || !orderSummary) {
    throw new Error("Could not load the account summary.");
  }

  return {
    memberSince: user.createdAt,
    orderCount: orderSummary.orderCount,
  };
}
