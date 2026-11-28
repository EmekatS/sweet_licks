import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { products } from "@/db/schema";
import type { Category } from "@/types";

export async function getAvailableProducts(category?: Category) {
  const conditions = [eq(products.isAvailable, true)];

  if (category) {
    conditions.push(eq(products.category, category));
  }

  return db
    .select({
      id: products.id,
      name: products.name,
      description: products.description,
      category: products.category,
      priceKobo: products.priceKobo,
      imagePath: products.imagePath,
    })
    .from(products)
    .where(and(...conditions))
    .orderBy(asc(products.name));
}
