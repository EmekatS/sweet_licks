import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { products } from "@/db/schema";
import type { Category } from "@/types";

export async function getAvailableProducts(category?: Category) {
  const conditions = [eq(products.isAvailable, true)];

  if (category) {
    conditions.push(eq(products.category, category));
  }

  const availableProducts = await db
    .select({
      id: products.id,
      name: products.name,
      description: products.description,
      category: products.category,
      priceCents: products.priceCents,
      imagePath: products.imagePath,
    })
    .from(products)
    .where(and(...conditions))
    .orderBy(asc(products.name));

  return availableProducts.map((product) => ({
    ...product,
    imagePath:
      product.category === "SWEET_TEA" &&
      product.imagePath?.startsWith("/images/products/")
        ? product.imagePath.replace(/\.png$/i, ".jpg")
        : product.imagePath,
  }));
}
