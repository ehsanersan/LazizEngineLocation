import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: Date | string, pattern?: string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (pattern === "short") {
    return d.toLocaleDateString("fa-IR");
  }
  return d.toISOString().split("T")[0];
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fa-IR", {
    style: "decimal",
    minimumFractionDigits: 0,
  }).format(amount) + " تومان";
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "An unexpected error occurred";
}

// Settings mappers
export function settingsEntriesToObject(entries: { key: string; value: string }[]): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const entry of entries) {
    try {
      obj[entry.key] = JSON.parse(entry.value);
    } catch {
      obj[entry.key] = entry.value;
    }
  }
  return obj;
}

export function settingsObjectToEntries(obj: Record<string, unknown>): { key: string; value: string }[] {
  return Object.entries(obj).map(([key, value]) => ({
    key,
    value: JSON.stringify(value),
  }));
}
