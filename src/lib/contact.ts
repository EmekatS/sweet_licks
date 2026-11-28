import { desc } from "drizzle-orm";
import { db } from "@/db/client";
import { contactSubmissions } from "@/db/schema";
import type { ContactSubmissionInput } from "@/types";

export async function createContactSubmission(
  input: ContactSubmissionInput,
): Promise<void> {
  await db.insert(contactSubmissions).values({
    name: input.name,
    email: input.email,
    topic: input.topic,
    orderCode: input.orderCode,
    message: input.message,
  });
}

export async function getContactSubmissions() {
  return db
    .select()
    .from(contactSubmissions)
    .orderBy(desc(contactSubmissions.createdAt));
}
