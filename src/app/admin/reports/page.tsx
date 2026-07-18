"use client";

import { useEffect, useState } from "react";
import { Card, StatCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { api } from "@/lib/api";
import type { ReportResponse, ReportAggregateItem } from "@/lib/types";
import * as XLSX from "xlsx";

const groupByOptions = [
  { value: "day", label: "روزانه" },
  { value: "week", label: "هفتگی" },
  { value: "month", label: "ماهانه" },
];

export default function ReportsPage() {
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    from: "",
    to: "",
    groupBy: "day",
  });

  const loadReport = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.from) params.append("from", filters.from);
      if (filters.to) params.append("to", filters.to);
      if (filters.groupBy) params.append("groupBy", filters.groupBy);

      const res = await api.get<ReportResponse>(`/api/reports?${params.toString()}`);
      setReport(res.data || null);
    } catch (error) {
      console.error("Error loading report:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const exportToExcel = () => {
    if (!report) return;

    const data = report.aggregates.map((item) => ({
      دوره: item.period,
      "تعداد سفارش": item.orderCount,
      "درآمد (تومان)": item.totalRevenue,
    }));

    // Add summary row
    data.push({
      دوره: "مجموع",
      "تعداد سفارش": report.totalOrders,
      "درآمد (تومان)": report.totalRevenue,
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "گزارش");
    XLSX.writeFile(wb, `report-${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">گزارشات</h1>
        <Button onClick={exportToExcel} variant="secondary" disabled={!report}>
          📥 خروجی اکسل
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <Input
              label="از تاریخ"
              type="date"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <Input
              label="تا تاریخ"
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <Select
              label="گروه‌بندی"
              value={filters.groupBy}
              onChange={(e) => setFilters({ ...filters, groupBy: e.target.value })}
              options={groupByOptions}
            />
          </div>
          <Button onClick={loadReport} isLoading={isLoading}>
            اعمال فیلتر
          </Button>
        </div>
      </Card>

      {/* Summary Stats */}
      {report && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <StatCard
            title="مجموع سفارشات"
            value={report.totalOrders.toLocaleString("fa-IR")}
            icon={<span className="text-2xl">📦</span>}
          />
          <StatCard
            title="درآمد کل"
            value={`${report.totalRevenue.toLocaleString("fa-IR")} تومان`}
            icon={<span className="text-2xl">💰</span>}
          />
        </div>
      )}

      {/* Data Table */}
      <Card title="جزئیات گزارش">
        {isLoading ? (
          <div className="text-center py-8 text-slate-500">در حال بارگذاری...</div>
        ) : !report || report.aggregates.length === 0 ? (
          <div className="text-center py-8 text-slate-500">داده‌ای یافت نشد</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-right py-3 px-4 font-medium text-slate-600">دوره</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">تعداد سفارش</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">درآمد</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">میانگین</th>
                </tr>
              </thead>
              <tbody>
                {report.aggregates.map((item, index) => (
                  <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{item.period}</td>
                    <td className="py-3 px-4">{item.orderCount.toLocaleString("fa-IR")}</td>
                    <td className="py-3 px-4">{item.totalRevenue.toLocaleString("fa-IR")} تومان</td>
                    <td className="py-3 px-4 text-slate-500">
                      {item.orderCount > 0 
                        ? Math.round(item.totalRevenue / item.orderCount).toLocaleString("fa-IR") 
                        : 0} تومان
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 font-semibold">
                  <td className="py-3 px-4">مجموع</td>
                  <td className="py-3 px-4">{report.totalOrders.toLocaleString("fa-IR")}</td>
                  <td className="py-3 px-4">{report.totalRevenue.toLocaleString("fa-IR")} تومان</td>
                  <td className="py-3 px-4 text-slate-500">
                    {report.totalOrders > 0 
                      ? Math.round(report.totalRevenue / report.totalOrders).toLocaleString("fa-IR") 
                      : 0} تومان
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
