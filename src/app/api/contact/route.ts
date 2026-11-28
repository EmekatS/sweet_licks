import { NextResponse } from "next/server";
import { createContactSubmission } from "@/lib/contact";
import { validateContactSubmission } from "@/lib/validation";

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

  const validation = validateContactSubmission(body);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  if (validation.data.website) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  try {
    await createContactSubmission(validation.data);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Could not save contact submission", error);
    return NextResponse.json(
      { error: "We could not send your message. Please try again." },
      { status: 500 },
    );
  }
}
