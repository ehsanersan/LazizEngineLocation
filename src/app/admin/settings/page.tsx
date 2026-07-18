"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";
import { settingsEntriesToObject } from "@/lib/utils";

interface SettingEntry {
  key: string;
  value: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<SettingEntry[]>("/api/settings");
      const entries = res.data || [];
      const obj: Record<string, string> = {};
      for (const entry of entries) {
        obj[entry.key] = entry.value;
      }
      setSettings(obj);
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    
    try {
      const entries = Object.entries(settings).map(([key, value]) => ({
        key,
        value,
      }));

      await api.put("/api/settings", { settings: entries });
      setMessage({ type: "success", text: "تنظیمات با موفقیت ذخیره شد" });
    } catch (error) {
      console.error("Error saving settings:", error);
      setMessage({ type: "error", text: "خطا در ذخیره تنظیمات" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSetting = () => {
    if (!newKey.trim()) return;
    setSettings({ ...settings, [newKey]: newValue });
    setNewKey("");
    setNewValue("");
  };

  const handleRemoveSetting = (key: string) => {
    const newSettings = { ...settings };
    delete newSettings[key];
    setSettings(newSettings);
  };

  const handleUpdateSetting = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500">در حال بارگذاری...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">تنظیمات</h1>
        <Button onClick={handleSave} isLoading={isSaving}>
          ذخیره تغییرات
        </Button>
      </div>

      {message && (
        <div className={`p-4 rounded-lg mb-6 ${
          message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
        }`}>
          {message.text}
        </div>
      )}

      <Card title="تنظیمات سیستم" className="mb-6">
        {Object.keys(settings).length === 0 ? (
          <p className="text-slate-500 text-center py-4">تنظیمی وجود ندارد</p>
        ) : (
          <div className="space-y-4">
            {Object.entries(settings).map(([key, value]) => (
              <div key={key} className="flex items-center gap-4">
                <div className="w-48">
                  <label className="text-sm font-medium text-slate-600">{key}</label>
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleUpdateSetting(key, e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleRemoveSetting(key)}
                >
                  حذف
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="افزودن تنظیم جدید">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <Input
              label="کلید"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="مثال: siteName"
            />
          </div>
          <div className="flex-1">
            <Input
              label="مقدار"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="مثال: لذیذ"
            />
          </div>
          <Button onClick={handleAddSetting} disabled={!newKey.trim()}>
            افزودن
          </Button>
        </div>
      </Card>
    </div>
  );
}
