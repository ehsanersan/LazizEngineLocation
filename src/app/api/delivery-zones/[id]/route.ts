import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { deliveryZones } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireRoles } from "@/lib/auth";
import { z } from "zod";

const updateDeliveryZoneSchema = z.object({
  name: z.string().min(1).optional(),
  coordinates: z.array(z.array(z.number())).optional(),
  branchId: z.string().uuid().optional(),
});

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const authResult = requireRoles(request, ["superadmin", "admin"]);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { id } = await params;
    const body = await request.json();
    const data = updateDeliveryZoneSchema.parse(body);

    const [updatedZone] = await db
      .update(deliveryZones)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(deliveryZones.id, id))
      .returning();

    if (!updatedZone) {
      return NextResponse.json(
        { success: false, message: "Delivery zone not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedZone });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid input", errors: error.issues },
        { status: 400 }
      );
    }
    console.error("Update delivery zone error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const authResult = requireRoles(request, ["superadmin"]);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { id } = await params;
    await db.delete(deliveryZones).where(eq(deliveryZones.id, id));
    return NextResponse.json({ success: true, data: null });
  } catch (error) {
    console.error("Delete delivery zone error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
