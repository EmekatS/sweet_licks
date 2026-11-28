import type {
  ContactSubmissionInput,
  SignInInput,
  SignUpInput,
  UpdateProfileInput,
} from "@/types";

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s]{7,20}$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

export function validateSignUp(input: unknown): ValidationResult<SignUpInput> {
  const record = asRecord(input);

  if (!record) {
    return { ok: false, error: "Invalid request body." };
  }

  const name = readString(record, "name").trim();
  const email = readString(record, "email").trim().toLowerCase();
  const password = readString(record, "password");
  const phone = readString(record, "phone").trim();

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "Enter your full name (2 to 100 characters)." };
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 255) {
    return { ok: false, error: "Enter a valid email address." };
  }

  if (password.length < 8) {
    return {
      ok: false,
      error: "Your password must be at least 8 characters long.",
    };
  }

  if (!PHONE_PATTERN.test(phone)) {
    return {
      ok: false,
      error: "Enter a valid phone number (7 to 20 characters).",
    };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      password,
      phone,
    },
  };
}

export function validateSignIn(input: unknown): ValidationResult<SignInInput> {
  const record = asRecord(input);

  if (!record) {
    return { ok: false, error: "Invalid request body." };
  }

  const email = readString(record, "email").trim().toLowerCase();
  const password = readString(record, "password");

  if (!email || !password) {
    return { ok: false, error: "Enter your email and password." };
  }

  return { ok: true, data: { email, password } };
}

export function validateProfileUpdate(
  input: unknown,
): ValidationResult<UpdateProfileInput> {
  const record = asRecord(input);

  if (!record) {
    return { ok: false, error: "Invalid request body." };
  }

  const name = readString(record, "name").trim();
  const phone = readString(record, "phone").trim();

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "Enter your full name (2 to 100 characters)." };
  }

  if (!PHONE_PATTERN.test(phone)) {
    return {
      ok: false,
      error: "Enter a valid phone number (7 to 20 characters).",
    };
  }

  return { ok: true, data: { name, phone } };
}

const CONTACT_TOPICS = new Set([
  "GENERAL",
  "ORDER_ISSUE",
  "DELIVERY_PROBLEM",
  "FEEDBACK",
  "WHOLESALE",
  "OTHER",
]);

export function validateContactSubmission(
  input: unknown,
): ValidationResult<ContactSubmissionInput> {
  const record = asRecord(input);

  if (!record) {
    return { ok: false, error: "Invalid request body." };
  }

  const name = readString(record, "name").trim();
  const email = readString(record, "email").trim().toLowerCase();
  const topic = readString(record, "topic").trim();
  const orderCode = readString(record, "orderCode").trim();
  const message = readString(record, "message").trim();
  const website = readString(record, "website").trim();

  if (name.length < 2 || name.length > 100) {
    return { ok: false, error: "Enter your name (2 to 100 characters)." };
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 255) {
    return { ok: false, error: "Enter a valid email address." };
  }

  if (!CONTACT_TOPICS.has(topic)) {
    return { ok: false, error: "Choose a valid topic." };
  }

  if (orderCode.length > 20) {
    return { ok: false, error: "The order code must be 20 characters or fewer." };
  }

  if (message.length < 10 || message.length > 2000) {
    return { ok: false, error: "Your message must be 10 to 2000 characters." };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic: topic as ContactSubmissionInput["topic"],
      orderCode: orderCode || null,
      message,
      website,
    },
  };
}
