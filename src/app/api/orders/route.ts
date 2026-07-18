import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { z } from "zod";

const orderItemSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().min(1),
  price: z.number().min(0),
});

const createOrderSchema = z.object({
  customerName: z.string().min(1),
  customerPhone: z.string().min(1),
  items: z.array(orderItemSchema).min(1),
  branchId: z.string().uuid(),
  deliveryZoneId: z.string().uuid().optional().nullable(),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const authResult = requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const branchId = searchParams.get("branchId");

    const conditions = [];
    if (status) conditions.push(eq(orders.status, status));
    if (branchId) conditions.push(eq(orders.branchId, branchId));

    const allOrders = await db
      .select()
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({ success: true, data: allOrders });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authResult = requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const data = createOrderSchema.parse(body);

    const totalPrice = data.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );

    const [newOrder] = await db
      .insert(orders)
      .values({
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        items: data.items,
        totalPrice,
        branchId: data.branchId,
        deliveryZoneId: data.deliveryZoneId,
        notes: data.notes,
        userId: authResult.sub,
        status: "pending",
      })
      .returning();

    return NextResponse.json({ success: true, data: newOrder }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid input", errors: error.issues },
        { status: 400 }
      );
    }
    console.error("Create order error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
