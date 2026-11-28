import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { createUser, findUserByEmail, isUniqueViolation } from "@/lib/users";
import { validateSignUp } from "@/lib/validation";

const DUPLICATE_EMAIL_MESSAGE =
  "That email is already registered. Try signing in instead.";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const validation = validateSignUp(body);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const { password, ...profile } = validation.data;

  try {
    const existingUser = await findUserByEmail(profile.email);

    if (existingUser) {
      return NextResponse.json(
        { error: DUPLICATE_EMAIL_MESSAGE },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({ ...profile, passwordHash });

    await createSession(user.id, user.role);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json(
        { error: DUPLICATE_EMAIL_MESSAGE },
        { status: 409 },
      );
    }

    console.error("Sign-up failed", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
