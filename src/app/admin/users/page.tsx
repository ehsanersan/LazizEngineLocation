"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { api } from "@/lib/api";
import type { User } from "@/db/schema";
import { useAuthStore } from "@/store/auth";

const roleOptions = [
  { value: "user", label: "کاربر" },
  { value: "admin", label: "مدیر" },
  { value: "superadmin", label: "مدیر کل" },
];

export default function UsersPage() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "user",
  });

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<User[]>("/api/users");
      setUsers(res.data || []);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetForm = () => {
    setForm({ name: "", email: "", password: "", phone: "", role: "user" });
  };

  const handleSubmit = async () => {
    try {
      await api.post("/api/users", form);
      setShowModal(false);
      resetForm();
      loadUsers();
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این کاربر مطمئن هستید؟")) return;
    
    try {
      await api.delete(`/api/users/${id}`);
      loadUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const getRoleBadge = (role: string) => {
    const variants: Record<string, "default" | "info" | "warning"> = {
      user: "default",
      admin: "info",
      superadmin: "warning",
    };
    const labels: Record<string, string> = {
      user: "کاربر",
      admin: "مدیر",
      superadmin: "مدیر کل",
    };
    return <Badge variant={variants[role] || "default"}>{labels[role] || role}</Badge>;
  };

  const isSuperadmin = currentUser?.role === "superadmin";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">کاربران</h1>
        {isSuperadmin && (
          <Button onClick={() => setShowModal(true)}>افزودن کاربر</Button>
        )}
      </div>

      <Card>
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">در حال بارگذاری...</div>
        ) : users.length === 0 ? (
          <div className="text-center py-8 text-slate-500">کاربری یافت نشد</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-right py-3 px-4 font-medium text-slate-600">نام</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">ایمیل</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تلفن</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">نقش</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تاریخ ثبت</th>
                  {isSuperadmin && (
                    <th className="text-right py-3 px-4 font-medium text-slate-600">عملیات</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{user.name}</td>
                    <td className="py-3 px-4">{user.email}</td>
                    <td className="py-3 px-4 font-mono text-sm">{user.phone || "-"}</td>
                    <td className="py-3 px-4">{getRoleBadge(user.role)}</td>
                    <td className="py-3 px-4 text-sm text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString("fa-IR")}
                    </td>
                    {isSuperadmin && (
                      <td className="py-3 px-4">
                        {user.id !== currentUser?.id && (
                          <Button 
                            size="sm" 
                            variant="danger" 
                            onClick={() => handleDelete(user.id)}
                          >
                            حذف
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add User Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title="افزودن کاربر"
      >
        <div className="space-y-4">
          <Input
            label="نام"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="ایمیل"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="رمز عبور"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <Input
            label="تلفن"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Select
            label="نقش"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={roleOptions}
          />
          <div className="flex gap-3 mt-6">
            <Button onClick={handleSubmit}>ذخیره</Button>
            <Button variant="secondary" onClick={() => {
              setShowModal(false);
              resetForm();
            }}>
              انصراف
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
