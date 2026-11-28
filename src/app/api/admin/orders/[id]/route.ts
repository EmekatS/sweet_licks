import { connection, NextResponse } from "next/server";
import { updateAdminOrderStatus } from "@/lib/orders";
import { ForbiddenError, requireAdmin, UnauthorizedError } from "@/lib/session";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await connection();

  try {
    await requireAdmin();
    const { id } = await context.params;
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("status" in body) ||
      !["ACCEPTED", "DISPATCHED", "CANCELLED"].includes(String(body.status))
    ) {
      return NextResponse.json({ error: "Choose a valid order status." }, { status: 400 });
    }

    const status = body.status as "ACCEPTED" | "DISPATCHED" | "CANCELLED";
    const order = await updateAdminOrderStatus(id, status);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    console.error("Could not update admin order", error);
    return NextResponse.json(
      { error: "We could not update the order. Please try again." },
      { status: 500 },
    );
  }
}
