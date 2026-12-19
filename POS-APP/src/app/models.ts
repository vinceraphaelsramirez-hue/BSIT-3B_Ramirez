export type Role = 'admin' | 'cashier';

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
  active?: boolean;
  createdAt?: string;
}

export interface Product {
  id: string;
  name: string;
  sku?: string;
  price: number;
  stock: number;
  category?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  sku?: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  receiptNo: string;
  createdAt: string;
  cashier: { id: string; username: string; name: string; role: Role };
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment: { method: 'cash'; amountPaid: number; change: number; status: string };
  status: string;
}

export interface ReportSummary {
  range: { from: string | null; to: string | null };
  totals: { totalSales: number; transactions: number; itemsSold: number; averageSale: number };
  topItems: Array<{ productId: string; name: string; sku?: string; qty: number; revenue: number }>;
}

export interface DailyReport {
  range: { from: string | null; to: string | null };
  days: Array<{ date: string; totalSales: number; transactions: number; itemsSold: number }>;
}
