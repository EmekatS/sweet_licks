import type { Category, MenuProduct } from "@/types";

const CATEGORY_IMAGES: Record<Category, string> = {
  CAKE: "/images/home/cakes.png",
  CUPCAKE: "/images/home/cupcakes.png",
  SWEET_TEA: "/images/home/sweet-tea.png",
  DONUT: "/images/home/donuts.png",
};

export function getCategoryImagePath(category: Category): string {
  return CATEGORY_IMAGES[category];
}

export function getProductImagePath(
  product: Pick<MenuProduct, "category" | "imagePath">,
): string {
  return product.imagePath?.startsWith("/")
    ? product.imagePath
    : CATEGORY_IMAGES[product.category];
}
