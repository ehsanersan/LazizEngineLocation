import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { requireRoles } from "@/lib/auth";
import { z } from "zod";

export async function GET(request: NextRequest) {
  const authResult = requireRoles(request, ["superadmin", "admin"]);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const allSettings = await db.select().from(settings);
    return NextResponse.json({ success: true, data: allSettings });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

const updateSettingsSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().min(1),
      value: z.string(),
    })
  ),
});

export async function PUT(request: NextRequest) {
  const authResult = requireRoles(request, ["superadmin", "admin"]);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await request.json();
    const { settings: newSettings } = updateSettingsSchema.parse(body);

    // Delete all existing settings and insert new ones
    await db.delete(settings);
    
    if (newSettings.length > 0) {
      await db.insert(settings).values(newSettings);
    }

    const allSettings = await db.select().from(settings);
    return NextResponse.json({ success: true, data: allSettings });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid input", errors: error.issues },
        { status: 400 }
      );
    }
    console.error("Update settings error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
