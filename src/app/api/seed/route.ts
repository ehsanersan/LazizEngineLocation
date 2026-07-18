import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, branches, orders, settings } from "@/db/schema";
import bcrypt from "bcryptjs";

export async function POST() {
  try {
    // Check if data already exists
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      return NextResponse.json({
        success: true,
        message: "Database already seeded",
      });
    }

    const passwordHash = await bcrypt.hash("admin123", 10);

    // Create superadmin
    const [superadmin] = await db
      .insert(users)
      .values({
        email: "superadmin@laziz.com",
        passwordHash,
        name: "Super Admin",
        role: "superadmin",
      })
      .returning();

    // Create branches
    const [branch1] = await db
      .insert(branches)
      .values({
        name: "Tehran Central",
        address: "Valiasr Square, Tehran",
        latitude: 35.7,
        longitude: 51.4,
        phone: "021-12345678",
      })
      .returning();

    const [branch2] = await db
      .insert(branches)
      .values({
        name: "North Branch",
        address: "Tajrish, Tehran",
        latitude: 35.8,
        longitude: 51.43,
        phone: "021-87654321",
      })
      .returning();

    // Create sample orders
    await db.insert(orders).values([
      {
        customerName: "علی محمدی",
        customerPhone: "09120000001",
        items: [
          { name: "پیتزا مخصوص", quantity: 2, price: 150000 },
          { name: "نوشابه", quantity: 2, price: 15000 },
        ],
        totalPrice: 330000,
        branchId: branch1.id,
        status: "pending",
      },
      {
        customerName: "سارا احمدی",
        customerPhone: "09120000002",
        items: [
          { name: "برگر دوبل", quantity: 1, price: 180000 },
          { name: "سیب زمینی سرخ کرده", quantity: 1, price: 45000 },
        ],
        totalPrice: 225000,
        branchId: branch1.id,
        status: "preparing",
      },
      {
        customerName: "محمد رضایی",
        customerPhone: "09120000003",
        items: [
          { name: "کباب کوبیده", quantity: 3, price: 120000 },
        ],
        totalPrice: 360000,
        branchId: branch2.id,
        status: "delivered",
      },
    ]);

    // Create default settings
    await db.insert(settings).values([
      { key: "appName", value: '"Laziz"' },
      { key: "maxOrdersPerHour", value: "50" },
      { key: "deliveryFee", value: "25000" },
      { key: "currency", value: '"تومان"' },
    ]);

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully",
      data: {
        superadmin: { email: superadmin.email },
        branches: [branch1.name, branch2.name],
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to seed database" },
      { status: 500 }
    );
  }
}
