import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { requireRoles } from "@/lib/auth";
import { format, startOfDay, endOfDay, startOfWeek, startOfMonth } from "date-fns";

export async function GET(request: NextRequest) {
  const authResult = requireRoles(request, ["superadmin", "admin"]);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const branchId = searchParams.get("branchId");
    const groupBy = searchParams.get("groupBy") || "day";

    const conditions = [];
    if (from) conditions.push(gte(orders.createdAt, new Date(from)));
    if (to) conditions.push(lte(orders.createdAt, endOfDay(new Date(to))));
    if (branchId) conditions.push(eq(orders.branchId, branchId));

    const allOrders = await db
      .select({
        createdAt: orders.createdAt,
        totalPrice: orders.totalPrice,
      })
      .from(orders)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // Aggregate by period
    const aggregated: Record<string, { count: number; revenue: number }> = {};

    allOrders.forEach((order) => {
      const date = new Date(order.createdAt);
      let key: string;

      if (groupBy === "month") {
        key = format(date, "yyyy-MM");
      } else if (groupBy === "week") {
        const weekStart = startOfWeek(date);
        key = format(weekStart, "yyyy-MM-dd");
      } else {
        key = format(date, "yyyy-MM-dd");
      }

      if (!aggregated[key]) {
        aggregated[key] = { count: 0, revenue: 0 };
      }
      aggregated[key].count += 1;
      aggregated[key].revenue += order.totalPrice;
    });

    const aggregates = Object.entries(aggregated)
      .map(([period, val]) => ({
        period,
        orderCount: val.count,
        totalRevenue: val.revenue,
      }))
      .sort((a, b) => a.period.localeCompare(b.period));

    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalPrice, 0);

    return NextResponse.json({
      success: true,
      data: {
        aggregates,
        totalOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error("Get reports error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
