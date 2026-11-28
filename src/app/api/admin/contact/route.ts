import { connection, NextResponse } from "next/server";
import { getContactSubmissions } from "@/lib/contact";
import { ForbiddenError, requireAdmin, UnauthorizedError } from "@/lib/session";

export async function GET() {
  await connection();

  try {
    await requireAdmin();
    const submissions = await getContactSubmissions();
    return NextResponse.json({ submissions });
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Could not load contact submissions", error);
    return NextResponse.json(
      { error: "We could not load contact submissions. Please try again." },
      { status: 500 },
    );
  }
}
