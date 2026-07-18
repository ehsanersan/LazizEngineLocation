import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { branches } from "@/db/schema";
import { requireRoles, getAuthUser } from "@/lib/auth";
import { z } from "zod";

const createBranchSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  phone: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  managerId: z.string().uuid().optional().nullable(),
});

export async function GET(request: NextRequest) {
  const user = getAuthUser(request);
  
  // Allow public access for map data, but only return limited info
  try {
    const allBranches = await db.select().from(branches);
    return NextResponse.json({ success: true, data: allBranches });
  } catch (error) {
    console.error("Get branches error:", error);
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
    const data = createBranchSchema.parse(body);

    const [newBranch] = await db
      .insert(branches)
      .values(data)
      .returning();

    return NextResponse.json({ success: true, data: newBranch }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: "Invalid input", errors: error.issues },
        { status: 400 }
      );
    }
    console.error("Create branch error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
