import { NextResponse, type NextRequest } from "next/server";
import { getAvailableProducts } from "@/lib/products";
import type { Category } from "@/types";

const CATEGORIES = new Set<Category>([
  "CAKE",
  "CUPCAKE",
  "SWEET_TEA",
  "DONUT",
]);

function isCategory(value: string): value is Category {
  return CATEGORIES.has(value as Category);
}

export async function GET(request: NextRequest) {
  const categoryParam = request.nextUrl.searchParams.get("category");

  if (categoryParam && !isCategory(categoryParam)) {
    return NextResponse.json(
      { error: "Invalid product category." },
      { status: 400 },
    );
  }

  const category =
    categoryParam && isCategory(categoryParam) ? categoryParam : undefined;
  const products = await getAvailableProducts(category);

  return NextResponse.json(products);
}
