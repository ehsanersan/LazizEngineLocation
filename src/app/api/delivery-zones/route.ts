import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { deliveryZones } from "@/db/schema";
import { requireAuth, requireRoles } from "@/lib/auth";
import { z } from "zod";

const createDeliveryZoneSchema = z.object({
  name: z.string().min(1),
  coordinates: z.array(z.array(z.number())),
  branchId: z.string().uuid(),
});

export async function GET(request: NextRequest) {
  const authResult = requireAuth(request);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const allZones = await db.select().from(deliveryZones);
    return NextResponse.json({ success: true, data: allZones });
  } catch (error) {
    console.error("Get delivery zones error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authResult = requireRoles(request, ["superadmin", "admin"]);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const data = createDeliveryZoneSchema.parse(body);

    const [newZone] = await db
      .insert(deliveryZones)
      .values(data)
      .returning();

    return NextResponse.json({ success: true, data: newZone }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid input", errors: error.issues },
        { status: 400 }
      );
    }
    console.error("Create delivery zone error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
