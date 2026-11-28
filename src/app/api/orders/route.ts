import { NextResponse } from "next/server";
import {
  createOrder,
  getOrderHistory,
  InvalidOrderError,
  parseCreateOrderInput,
  UnavailableProductError,
} from "@/lib/orders";
import { requireAuth, UnauthorizedError } from "@/lib/session";

export async function GET() {
  try {
    const user = await requireAuth();
    const orders = await getOrderHistory(user.id);
    return NextResponse.json({ orders });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Could not load order history", error);
    return NextResponse.json(
      { error: "We could not load your order history. Please try again." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "The order details could not be read." },
        { status: 400 },
      );
    }

    const order = await createOrder(user.id, parseCreateOrderInput(body));

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (
      error instanceof InvalidOrderError ||
      error instanceof UnavailableProductError
    ) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error("Could not create order", error);
    return NextResponse.json(
      { error: "We could not place your order. Please try again." },
      { status: 500 },
    );
  }
}
