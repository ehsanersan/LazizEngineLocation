"use client";

import { useEffect, useState } from "react";
import { Card, StatCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/Badge";
import { api } from "@/lib/api";
import type { Order, Branch, OrderItem } from "@/db/schema";

export default function UserDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    branchId: "",
    notes: "",
    items: [{ name: "", quantity: 1, price: 0 }] as OrderItem[],
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [ordersRes, branchesRes] = await Promise.all([
        api.get<Order[]>("/api/orders"),
        api.get<Branch[]>("/api/branches"),
      ]);
      setOrders(ordersRes.data || []);
      setBranches(branchesRes.data || []);
      if (branchesRes.data && branchesRes.data.length > 0) {
        setForm((f) => ({ ...f, branchId: branchesRes.data![0].id }));
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleItemChange = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...form.items];
    (newItems[index] as Record<string, string | number>)[field] = value;
    setForm({ ...form, items: newItems });
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { name: "", quantity: 1, price: 0 }] });
  };

  const removeItem = (index: number) => {
    if (form.items.length === 1) return;
    const newItems = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: newItems });
  };

  const handleSubmit = async () => {
    try {
      await api.post("/api/orders", {
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        branchId: form.branchId,
        notes: form.notes || undefined,
        items: form.items.filter((item) => item.name.trim()),
      });
      setShowModal(false);
      setForm({
        customerName: "",
        customerPhone: "",
        branchId: branches[0]?.id || "",
        notes: "",
        items: [{ name: "", quantity: 1, price: 0 }],
      });
      loadData();
    } catch (error) {
      console.error("Error creating order:", error);
    }
  };

  const totalPrice = form.items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">داشبورد کاربر</h1>
        <Button onClick={() => setShowModal(true)}>ثبت سفارش جدید</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="کل سفارشات"
          value={orders.length}
          icon={<span className="text-2xl">📦</span>}
        />
        <StatCard
          title="در انتظار"
          value={orders.filter((o) => o.status === "pending").length}
          icon={<span className="text-2xl">⏳</span>}
        />
        <StatCard
          title="تحویل شده"
          value={orders.filter((o) => o.status === "delivered").length}
          icon={<span className="text-2xl">✅</span>}
        />
      </div>

      {/* Orders Table */}
      <Card title="سفارشات من">
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">در حال بارگذاری...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8 text-slate-500">سفارشی ثبت نشده است</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مشتری</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">آیتم‌ها</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مبلغ</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">وضعیت</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تاریخ</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div>{order.customerName}</div>
                      <div className="text-sm text-slate-500">{order.customerPhone}</div>
                    </td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* New Order Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="ثبت سفارش جدید"
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="نام مشتری"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              required
            />
            <Input
              label="تلفن"
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              required
            />
          </div>

          <Select
            label="شعبه"
            value={form.branchId}
            onChange={(e) => setForm({ ...form, branchId: e.target.value })}
            options={branches.map((b) => ({ value: b.id, label: b.name }))}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">آیتم‌ها</label>
            {form.items.map((item, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  placeholder="نام آیتم"
                  value={item.name}
                  onChange={(e) => handleItemChange(index, "name", e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg"
                />
                <input
                  type="number"
                  placeholder="تعداد"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, "quantity", parseInt(e.target.value) || 1)}
                  className="w-20 px-3 py-2 border border-slate-300 rounded-lg"
                  min="1"
                />
                <input
                  type="number"
                  placeholder="قیمت"
                  value={item.price}
                  onChange={(e) => handleItemChange(index, "price", parseInt(e.target.value) || 0)}
                  className="w-32 px-3 py-2 border border-slate-300 rounded-lg"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(index)}
                  disabled={form.items.length === 1}
                >
                  ✕
                </Button>
              </div>
            ))}
            <Button type="button" variant="secondary" size="sm" onClick={addItem}>
              + افزودن آیتم
            </Button>
          </div>

          <Input
            label="توضیحات"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="bg-slate-50 p-4 rounded-lg">
            <div className="flex justify-between">
              <span className="font-medium">جمع کل:</span>
              <span className="font-bold">{totalPrice.toLocaleString("fa-IR")} تومان</span>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button onClick={handleSubmit}>ثبت سفارش</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              انصراف
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
