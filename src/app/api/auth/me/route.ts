import { connection, NextResponse } from "next/server";
import { getCurrentUser, requireAuth, UnauthorizedError } from "@/lib/session";
import { updateUserProfile } from "@/lib/users";
import { validateProfileUpdate } from "@/lib/validation";

export async function GET() {
  // This route always depends on the request's session cookie, so keep it out
  // of prerendering entirely.
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Could not read the current user", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth();
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    const validation = validateProfileUpdate(body);

    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 },
      );
    }

    const updatedUser = await updateUserProfile(user.id, validation.data);
    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Could not update the current user", error);
    return NextResponse.json(
      { error: "We could not save your profile. Please try again." },
      { status: 500 },
    );
  }
}
