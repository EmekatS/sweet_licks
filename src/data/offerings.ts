export type Offering = {
  name: string;
  description: string;
  image: string;
  alt: string;
  href: string;
};

export const OFFERINGS: Offering[] = [
  {
    name: "Cakes",
    description: "Soft layered sponges frosted with whipped berry cream.",
    image: "/images/home/cakes.png",
    alt: "Pastel pink strawberry layer cake with fresh berries",
    href: "/menu?category=CAKE",
  },
  {
    name: "Cupcakes",
    description: "Tall buttercream swirls in six cheerful daily flavors.",
    image: "/images/home/cupcakes.png",
    alt: "Vanilla cupcakes with swirled pink raspberry buttercream",
    href: "/menu?category=CUPCAKE",
  },
  {
    name: "Sweet Tea",
    description: "Slow-steeped peach and hibiscus iced teas made fresh.",
    image: "/images/home/sweet-tea.png",
    alt: "Frosted glass of peach iced sweet tea with fresh mint",
    href: "/menu?category=SWEET_TEA",
  },
  {
    name: "Donuts",
    description: "Pillow-soft brioche rings dipped in glossy fruit glazes.",
    image: "/images/home/donuts.png",
    alt: "Freshly baked brioche donuts with pink strawberry glaze",
    href: "/menu?category=DONUT",
  },
];
