// User roles enum
export enum UserRole {
  SUPERADMIN = "superadmin",
  ADMIN = "admin",
  USER = "user",
}

// Order status enum
export enum OrderStatus {
  PENDING = "pending",
  PREPARING = "preparing",
  DELIVERING = "delivering",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
}

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

// User types
export interface CreateUserRequest {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: string;
  branchId?: string;
}

export interface UpdateUserRequest {
  email?: string;
  name?: string;
  phone?: string;
  role?: string;
  branchId?: string;
}

// Branch types
export interface CreateBranchRequest {
  name: string;
  address: string;
  phone?: string;
  latitude: number;
  longitude: number;
  managerId?: string;
}

export interface UpdateBranchRequest {
  name?: string;
  address?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  managerId?: string;
}

// Delivery Zone types
export interface CreateDeliveryZoneRequest {
  name: string;
  coordinates: number[][];
  branchId: string;
}

export interface UpdateDeliveryZoneRequest {
  name?: string;
  coordinates?: number[][];
  branchId?: string;
}

// Order types
export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface CreateOrderRequest {
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  branchId: string;
  deliveryZoneId?: string;
  notes?: string;
}

export interface UpdateOrderStatusRequest {
  status: string;
}

// Report types
export interface ReportQuery {
  from?: string;
  to?: string;
  branchId?: string;
  groupBy?: "day" | "week" | "month";
}

export interface ReportAggregateItem {
  period: string;
  orderCount: number;
  totalRevenue: number;
}

export interface ReportResponse {
  aggregates: ReportAggregateItem[];
  totalOrders: number;
  totalRevenue: number;
}

// Settings types
export type SettingsObject = Record<string, unknown>;

export interface SettingEntry {
  key: string;
  value: string;
}

export interface UpdateSettingsRequest {
  settings: Record<string, unknown>;
}
