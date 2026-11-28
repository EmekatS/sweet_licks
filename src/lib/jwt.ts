import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@/types";

export const SESSION_COOKIE = "sl_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type SessionPayload = {
  userId: string;
  role: Role;
};

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long.");
  }

  return new TextEncoder().encode(secret);
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    const role = payload.role;

    if (
      typeof payload.sub !== "string" ||
      (role !== "CUSTOMER" && role !== "ADMIN")
    ) {
      return null;
    }

    return { userId: payload.sub, role };
  } catch {
    return null;
  }
}
