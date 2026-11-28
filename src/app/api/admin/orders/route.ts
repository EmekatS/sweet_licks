import { connection, NextResponse } from "next/server";
import { getAdminOrders } from "@/lib/orders";
import { ForbiddenError, requireAdmin, UnauthorizedError } from "@/lib/session";

export async function GET() {
  await connection();

  try {
    await requireAdmin();
    const orders = await getAdminOrders();
    return NextResponse.json({ orders });
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Could not load admin orders", error);
    return NextResponse.json(
      { error: "We could not load the order queue. Please try again." },
      { status: 500 },
    );
  }
}
