import bcrypt from "bcryptjs";
import { db } from "./client";
import { products, users } from "./schema";

const starterProducts = [
  { name: "Strawberry Shortcake", description: "Vanilla sponge, strawberries and whipped cream.", category: "CAKE" as const, priceKobo: 340000, isAvailable: true },
  { name: "Chocolate Fudge Cake", description: "Rich chocolate cake with fudgy icing.", category: "CAKE" as const, priceKobo: 380000, isAvailable: true },
  { name: "Vanilla Bean Cupcake", description: "Soft vanilla cupcake with vanilla buttercream.", category: "CUPCAKE" as const, priceKobo: 45000, isAvailable: true },
  { name: "Peach Sweet Tea", description: "Chilled sweet tea with ripe peach.", category: "SWEET_TEA" as const, priceKobo: 55000, isAvailable: true },
  { name: "Strawberry Glaze Donut", description: "Fluffy brioche donut with strawberry glaze.", category: "DONUT" as const, priceKobo: 140000, isAvailable: true },
];

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set before seeding.");
  }

  await db.insert(products).values(starterProducts).onConflictDoNothing();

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
