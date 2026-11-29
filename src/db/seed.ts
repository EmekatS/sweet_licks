import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./client";
import { products, users } from "./schema";

const starterProducts = [
  { name: "Burnt Basque Cheesecake", description: "A crustless cheesecake with a deeply caramelized, cracked top and a creamy, jiggly center.", category: "CAKE" as const, priceCents: 4200, imagePath: "/images/products/burnt-basque-cheescake.jpg", isAvailable: true },
  { name: "Naked Honey Drip Cake", description: "Thin exposed frosting layers with honey dripping down the sides, topped with fresh berries and edible flowers.", category: "CAKE" as const, priceCents: 4500, imagePath: "/images/products/naked-hone-dripped-cake.jpg", isAvailable: true },
  { name: "Mirror Glaze Chocolate Cake", description: "Chocolate cake finished with a glossy mirror glaze and gold leaf.", category: "CAKE" as const, priceCents: 5800, imagePath: "/images/products/mirror-glaze-chocolate-cake.jpg", isAvailable: true },
  { name: "Lotus Biscoff Crumble Cake", description: "Caramelized biscuit crumble with Biscoff drip and whole cookies pressed into the sides.", category: "CAKE" as const, priceCents: 4800, imagePath: "/images/products/locus-biscoff-crumble-cake.jpg", isAvailable: true },
  { name: "Pistachio Rose Layer Cake", description: "Pistachio sponge layered with rose-scented buttercream, finished with crushed pistachio and dried rose petals.", category: "CAKE" as const, priceCents: 5500, imagePath: "/images/products/pistachio-rose-layer-cake.jpg", isAvailable: true },
  { name: "Ube Velvet Cake", description: "Vivid purple ube sponge with cream cheese frosting and toasted coconut flakes.", category: "CAKE" as const, priceCents: 5000, imagePath: "/images/products/ube-velvet-cake.jpg", isAvailable: true },
  { name: "Tiramisu Layer Cake", description: "Espresso-soaked sponge layered with mascarpone cream and finished with cocoa.", category: "CAKE" as const, priceCents: 4600, imagePath: "/images/products/tiramisu-layer-cake.jpg", isAvailable: true },
  { name: "Strawberry Shortcake Tower", description: "Tall stacked naked layers with whipped cream and cascading fresh strawberries.", category: "CAKE" as const, priceCents: 5200, imagePath: "/images/products/strawberry-shortcake-tower-cake.jpg", isAvailable: true },
  { name: "Salted Caramel Drip Cake", description: "Dark chocolate cake with golden caramel drip, flaky sea salt and chocolate curls.", category: "CAKE" as const, priceCents: 4800, imagePath: "/images/products/salted-caramel-drip-cake.jpg", isAvailable: true },
  { name: "Matcha Red Bean Cake", description: "Pale green matcha sponge with sweet red bean filling and a matcha dust finish.", category: "CAKE" as const, priceCents: 5000, imagePath: "/images/products/matcha-red-bean-cake.jpg", isAvailable: true },
  { name: "Brown Sugar Boba Cupcake", description: "Brown sugar cake with swirled frosting and a tapioca pearl topping.", category: "CUPCAKE" as const, priceCents: 500, imagePath: "/images/products/brown-sugar-boba-cupcake.jpg", isAvailable: true },
  { name: "Hibiscus Rose Cupcake", description: "Hibiscus-infused pink cake with a rose buttercream swirl and dried petal garnish.", category: "CUPCAKE" as const, priceCents: 450, imagePath: "/images/products/hibiscus-rose-cupcake.jpg", isAvailable: true },
  { name: "Salted Caramel Stuffed Cupcake", description: "A cupcake with a gooey caramel core and a caramel drizzle swirl on top.", category: "CUPCAKE" as const, priceCents: 500, imagePath: "/images/products/salted-caramel-stuffed-cupcake.jpg", isAvailable: true },
  { name: "Matcha White Chocolate Cupcake", description: "Matcha sponge with a white chocolate ganache center and matcha-dusted buttercream.", category: "CUPCAKE" as const, priceCents: 500, imagePath: "/images/products/matcha-white-chocolate-cupcake.jpg", isAvailable: true },
  { name: "Red Velvet Cheesecake Cupcake", description: "A red velvet cupcake with a cheesecake core and cream cheese swirl.", category: "CUPCAKE" as const, priceCents: 550, imagePath: "/images/products/red-velvelt-cheescake-cupcake.jpg", isAvailable: true },
  { name: "Brown Butter Glazed Cronut", description: "Croissant-dough layers finished with a nutty brown butter glaze.", category: "DONUT" as const, priceCents: 550, imagePath: "/images/products/brom-butter-glazed-cronut.jpg", isAvailable: true },
  { name: "Biscoff Cream-Filled Donut", description: "A donut filled with Biscoff cream, topped with cookie crumbs and a mini cookie.", category: "DONUT" as const, priceCents: 500, imagePath: "/images/products/biscoff-cream-filled-donut.jpg", isAvailable: true },
  { name: "Strawberry Matcha Split Donut", description: "A donut with a glaze split straight down the middle between strawberry and matcha.", category: "DONUT" as const, priceCents: 500, imagePath: "/images/products/strawberry-matcha-filled-donut.jpg", isAvailable: true },
  { name: "Pistachio Baklava Donut", description: "Pistachio glaze with honey drizzle, chopped pistachio and phyllo shards.", category: "DONUT" as const, priceCents: 600, imagePath: "/images/products/pistachio-baklava-donut.jpg", isAvailable: true },
  { name: "Blueberry Lavender Donut", description: "A lavender-glazed donut with blueberry compote filling and dried lavender buds.", category: "DONUT" as const, priceCents: 550, imagePath: "/images/products/blueberry-lavender-donut.jpg", isAvailable: true },
  { name: "S’mores Donut", description: "Chocolate glaze, torched marshmallow fluff and graham cracker crumble.", category: "DONUT" as const, priceCents: 500, imagePath: "/images/products/s'mores-donut.jpg", isAvailable: true },
  { name: "Ube Coconut Donut", description: "A donut topped with purple ube glaze and toasted coconut flakes.", category: "DONUT" as const, priceCents: 550, imagePath: "/images/products/ube-coconut-donut.jpg", isAvailable: true },
  { name: "Salted Caramel Pretzel Donut", description: "A donut with caramel glaze, crushed pretzel pieces and caramel drizzle.", category: "DONUT" as const, priceCents: 500, imagePath: "/images/products/salted-caramel-donuts.jpg", isAvailable: true },
  { name: "Red Velvet Cream Cheese Donut", description: "Red velvet cake donut with cream cheese glaze and white chocolate shavings.", category: "DONUT" as const, priceCents: 550, imagePath: "/images/products/red-velvet-cream-cheese-donut.jpg", isAvailable: true },
  { name: "Passionfruit Chocolate Donut", description: "A donut with dark chocolate glaze and tangy passionfruit curd filling.", category: "DONUT" as const, priceCents: 550, imagePath: "/images/products/passionfruit-chocolate-donut.jpg", isAvailable: true },
  { name: "Brown Sugar Boba Milk Tea", description: "Brown sugar syrup drizzled in swirls down the glass, chewy tapioca pearls, topped with a thick layer of milk foam.", category: "SWEET_TEA" as const, priceCents: 650, imagePath: "/images/products/brown-sugar-boba-milk-tea.jpg", isAvailable: true },
  { name: "Butterfly Pea Color-Changing Lemonade Tea", description: "Deep blue butterfly pea tea poured over ice, turns violet-pink the moment fresh lemon hits it.", category: "SWEET_TEA" as const, priceCents: 600, imagePath: "/images/products/butterfly-pea-color-changing-lemonade-tea.jpg", isAvailable: true },
  { name: "Lavender Honey Oat Milk Tea", description: "Black tea steeped with dried lavender, sweetened with honey, finished with creamy oat milk.", category: "SWEET_TEA" as const, priceCents: 650, imagePath: "/images/products/lavender-honey-oat-milk-tea.jpg", isAvailable: true },
  { name: "Strawberry Matcha Cream Tea", description: "Layered strawberry puree and matcha-sweet tea with a vanilla cream top, served in a clear cup to show the layers.", category: "SWEET_TEA" as const, priceCents: 700, imagePath: "/images/products/strawberry-matcha-cream-tea.jpg", isAvailable: true },
  { name: "Hibiscus Rose Sparkling Tea", description: "Hibiscus tea, rose syrup, and a splash of soda, garnished with a dried rose petal or edible flower.", category: "SWEET_TEA" as const, priceCents: 600, imagePath: "/images/products/hibiscus-rose-sparkling-tea.jpg", isAvailable: true },
  { name: "Thai Tea with Condensed Milk Cloud Foam", description: "Classic spiced Thai tea topped with a thick, slightly salted condensed-milk cold foam.", category: "SWEET_TEA" as const, priceCents: 650, imagePath: "/images/products/thai-tea-condensed-milk-cloud-foam.jpg", isAvailable: true },
  { name: "Peach Jasmine Cold Brew Tea", description: "Cold-brewed jasmine green tea with fresh peach puree and a few muddled peach slices.", category: "SWEET_TEA" as const, priceCents: 600, imagePath: "/images/products/peach-jasmine-cold-brew-tea.jpg", isAvailable: true },
  { name: "Passionfruit Dragonfruit Sweet Tea", description: "Bright pink dragonfruit on the bottom, passionfruit sweet tea poured over, served unstirred for the gradient look.", category: "SWEET_TEA" as const, priceCents: 700, imagePath: "/images/products/passionfruit-dragonfruit-sweet-tea.jpg", isAvailable: true },
  { name: "Vanilla Bean Brown Sugar Chai Latte Tea", description: "Chai-spiced tea with brown sugar and real vanilla bean flecks, topped with cinnamon dust.", category: "SWEET_TEA" as const, priceCents: 650, imagePath: "/images/products/vanilla-bean-brown-sugar-chai-latte.jpg", isAvailable: true },
  { name: "Blackberry Sage Sweet Tea Spritz", description: "Muddled blackberries and fresh sage in black tea, topped with soda for a light, herby fizz.", category: "SWEET_TEA" as const, priceCents: 650, imagePath: "/images/products/blackberry-sage-sweet-tea-spritz.jpg", isAvailable: true },
];

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding.");
  }

  for (const product of starterProducts) {
    const [existingProduct] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.name, product.name))
      .limit(1);

    if (existingProduct) {
      await db
        .update(products)
        .set({
          ...product,
          imagePath: product.imagePath ?? null,
        })
        .where(eq(products.id, existingProduct.id));
    } else {
      await db.insert(products).values(product);
    }
  }

  await db
    .update(products)
    .set({ isAvailable: false })
    .where(eq(products.name, "Peach Sweet Tea"));

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await db.insert(users).values({
    name: "Sweet Licks Admin",
    email: adminEmail.trim().toLowerCase(),
    passwordHash,
    phone: "0000000000",
    role: "ADMIN",
  }).onConflictDoUpdate({
    target: users.email,
    set: {
      name: "Sweet Licks Admin",
      passwordHash,
      phone: "0000000000",
      role: "ADMIN",
    },
  });

  console.log("Sweet Licks seed complete.");
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
