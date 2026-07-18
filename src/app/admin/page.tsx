"use client";

import { useEffect, useState } from "react";
import { Card, StatCard } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { api } from "@/lib/api";
import type { Order } from "@/db/schema";
import type { ReportResponse } from "@/lib/types";

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [ordersRes, reportRes] = await Promise.all([
          api.get<Order[]>("/api/orders"),
          api.get<ReportResponse>("/api/reports"),
        ]);
        setOrders(ordersRes.data || []);
        setReport(reportRes.data || null);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">در حال بارگذاری...</div>
      </div>
    );
  }

  const pendingOrders = orders.filter((o) => o.status === "pending");
  const preparingOrders = orders.filter((o) => o.status === "preparing");

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">داشبورد</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="کل سفارشات"
          value={report?.totalOrders || 0}
          icon={<span className="text-2xl">📦</span>}
        />
        <StatCard
          title="درآمد کل"
          value={`${(report?.totalRevenue || 0).toLocaleString("fa-IR")} تومان`}
          icon={<span className="text-2xl">💰</span>}
        />
        <StatCard
          title="در انتظار"
          value={pendingOrders.length}
          icon={<span className="text-2xl">⏳</span>}
        />
        <StatCard
          title="در حال آماده‌سازی"
          value={preparingOrders.length}
          icon={<span className="text-2xl">👨‍🍳</span>}
        />
      </div>

      {/* Recent Orders */}
      <Card title="سفارشات اخیر">
        {orders.length === 0 ? (
          <p className="text-slate-500 text-center py-8">سفارشی وجود ندارد</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مشتری</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تلفن</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مبلغ</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">وضعیت</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 10).map((order) => (
                  <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">{order.customerName}</td>
                    <td className="py-3 px-4 font-mono text-sm">{order.customerPhone}</td>
                    <td className="py-3 px-4">{order.totalPrice.toLocaleString("fa-IR")} تومان</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
