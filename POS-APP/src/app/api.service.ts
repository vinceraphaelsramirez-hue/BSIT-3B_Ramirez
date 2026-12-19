import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { DailyReport, Product, ReportSummary, Sale, User } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // Products
  getProducts(q?: string) {
    let params = new HttpParams();
    if (q) params = params.set('q', q);
    return this.http.get<Product[]>('/api/products', { params });
  }
  createProduct(payload: Partial<Product>) { return this.http.post<Product>('/api/products', payload); }
  updateProduct(id: string, payload: Partial<Product>) { return this.http.put<Product>(`/api/products/${id}`, payload); }
  deleteProduct(id: string) { return this.http.delete<{ deleted: boolean }>(`/api/products/${id}`); }

  // Sales
  createSale(payload: { items: Array<{ productId: string; qty: number }>; paymentMethod: 'cash'; amountPaid: number; discount?: number; tax?: number; }) {
    return this.http.post<Sale>('/api/sales', payload);
  }
  getSales() { return this.http.get<Sale[]>('/api/sales'); }
  getSale(id: string) { return this.http.get<Sale>(`/api/sales/${id}`); }

  // Reports
  getSummary(from?: string, to?: string) {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return this.http.get<ReportSummary>('/api/reports/summary', { params });
  }
  getDaily(from?: string, to?: string) {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return this.http.get<DailyReport>('/api/reports/daily', { params });
  }

  // Users
  getUsers() { return this.http.get<User[]>('/api/users'); }
  createUser(payload: { name: string; username: string; password: string; role: 'admin' | 'cashier' }) {
    return this.http.post<User>('/api/users', payload);
  }
  updateUser(id: string, payload: Partial<User & { password: string }>) { return this.http.patch<User>(`/api/users/${id}`, payload); }
}
