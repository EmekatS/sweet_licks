import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import type { AuthUser, UpdateProfileInput } from "@/types";

export type UserRecord = typeof users.$inferSelect;

const authUserColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  phone: users.phone,
  role: users.role,
};

export async function findUserByEmail(
  email: string,
): Promise<UserRecord | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return user ?? null;
}

export async function findUserById(id: string): Promise<AuthUser | null> {
  const [user] = await db
    .select(authUserColumns)
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  return user ?? null;
}

export type NewUser = {
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
};

export async function createUser(input: NewUser): Promise<AuthUser> {
  const [user] = await db
    .insert(users)
    .values({ ...input, role: "CUSTOMER" })
    .returning(authUserColumns);

  if (!user) {
    throw new Error("User insert returned no row.");
  }

  return user;
}

export async function updateUserProfile(
  id: string,
  input: UpdateProfileInput,
): Promise<AuthUser> {
  const [user] = await db
    .update(users)
    .set(input)
    .where(eq(users.id, id))
    .returning(authUserColumns);

  if (!user) {
    throw new Error("Profile update returned no user.");
  }

  return user;
}

export function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  return (error as { code?: unknown }).code === "23505";
}
