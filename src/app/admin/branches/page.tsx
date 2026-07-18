"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { api } from "@/lib/api";
import type { Branch } from "@/db/schema";

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    latitude: "",
    longitude: "",
  });

  const loadBranches = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<Branch[]>("/api/branches");
      setBranches(res.data || []);
    } catch (error) {
      console.error("Error loading branches:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const resetForm = () => {
    setForm({ name: "", address: "", phone: "", latitude: "", longitude: "" });
    setEditingBranch(null);
  };

  const openModal = (branch?: Branch) => {
    if (branch) {
      setEditingBranch(branch);
      setForm({
        name: branch.name,
        address: branch.address,
        phone: branch.phone || "",
        latitude: String(branch.latitude),
        longitude: String(branch.longitude),
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        name: form.name,
        address: form.address,
        phone: form.phone || undefined,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
      };

      if (editingBranch) {
        await api.patch(`/api/branches/${editingBranch.id}`, data);
      } else {
        await api.post("/api/branches", data);
      }

      setShowModal(false);
      resetForm();
      loadBranches();
    } catch (error) {
      console.error("Error saving branch:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("آیا از حذف این شعبه مطمئن هستید؟")) return;
    
    try {
      await api.delete(`/api/branches/${id}`);
      loadBranches();
    } catch (error) {
      console.error("Error deleting branch:", error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">شعب</h1>
        <Button onClick={() => openModal()}>افزودن شعبه</Button>
      </div>

      <Card>
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">در حال بارگذاری...</div>
        ) : branches.length === 0 ? (
          <div className="text-center py-8 text-slate-500">شعبه‌ای یافت نشد</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-right py-3 px-4 font-medium text-slate-600">نام</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">آدرس</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تلفن</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">مختصات</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((branch) => (
                  <tr key={branch.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{branch.name}</td>
                    <td className="py-3 px-4">{branch.address}</td>
                    <td className="py-3 px-4 font-mono text-sm">{branch.phone || "-"}</td>
                    <td className="py-3 px-4 text-sm text-slate-500">
                      {branch.latitude.toFixed(4)}, {branch.longitude.toFixed(4)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => openModal(branch)}>
                          ویرایش
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete(branch.id)}>
                          حذف
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title={editingBranch ? "ویرایش شعبه" : "افزودن شعبه"}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="نام شعبه"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="آدرس"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <Input
            label="تلفن"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="عرض جغرافیایی"
              type="number"
              step="any"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              required
            />
            <Input
              label="طول جغرافیایی"
              type="number"
              step="any"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              required
            />
          </div>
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
