"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { api } from "@/lib/api";
import type { Order } from "@/db/schema";

const statusOptions = [
  { value: "pending", label: "در انتظار" },
  { value: "preparing", label: "در حال آماده‌سازی" },
  { value: "delivering", label: "در حال ارسال" },
  { value: "delivered", label: "تحویل شده" },
  { value: "cancelled", label: "لغو شده" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const params = filterStatus ? `?status=${filterStatus}` : "";
      const res = await api.get<Order[]>(`/api/orders${params}`);
      setOrders(res.data || []);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    
    try {
      await api.patch(`/api/orders/${selectedOrder.id}/status`, { status: newStatus });
      setSelectedOrder(null);
      setNewStatus("");
      loadOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">سفارشات</h1>
        <div className="flex items-center gap-4">
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            options={[
              { value: "", label: "همه وضعیت‌ها" },
              ...statusOptions,
            ]}
            className="mb-0 w-48"
          />
          <Button onClick={loadOrders} variant="secondary">
            بروزرسانی
          </Button>
        </div>
      </div>

      <Card>
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">در حال بارگذاری...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8 text-slate-500">سفارشی یافت نشد</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مشتری</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تلفن</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">آیتم‌ها</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مبلغ</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">وضعیت</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تاریخ</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">{order.customerName}</td>
                    <td className="py-3 px-4 font-mono text-sm">{order.customerPhone}</td>
                    <td className="py-3 px-4 text-sm">
                      {order.items.map((item, i) => (
                        <div key={i}>{item.name} × {item.quantity}</div>
                      ))}
                    </td>
                    <td className="py-3 px-4">{order.totalPrice.toLocaleString("fa-IR")} تومان</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString("fa-IR")}
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedOrder(order);
                          setNewStatus(order.status);
                        }}
                      >
                        تغییر وضعیت
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Update Status Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title="تغییر وضعیت سفارش"
      >
        {selectedOrder && (
          <div>
            <p className="mb-4 text-slate-600">
              سفارش: {selectedOrder.customerName}
            </p>
            <Select
              label="وضعیت جدید"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              options={statusOptions}
            />
            <div className="flex gap-3 mt-6">
              <Button onClick={handleUpdateStatus}>ذخیره</Button>
              <Button variant="secondary" onClick={() => setSelectedOrder(null)}>
                انصراف
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
