import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api.service';
import { Product } from '../../models';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h2>Inventory</h2>
        <p>Manage products, prices, and stock quantity.</p>
      </div>
      <div class="actions">
        <input class="input" style="min-width:220px" placeholder="Search..." [(ngModel)]="search" (ngModelChange)="load()" />
        <button class="btn btn-primary" (click)="startNew()">+ Add Product</button>
      </div>
    </div>

    <div *ngIf="message()" class="alert alert-success">{{ message() }}</div>
    <div *ngIf="error()" class="alert alert-error">{{ error() }}</div>

    <div class="card card-pad" *ngIf="editing() as f">
      <h3 class="card-title">{{ f.id ? 'Edit Product' : 'New Product' }}</h3>
      <div class="form-row-3">
        <label class="field">Name <input class="input" [(ngModel)]="f.name" /></label>
        <label class="field">SKU <input class="input" [(ngModel)]="f.sku" /></label>
        <label class="field">Category <input class="input" [(ngModel)]="f.category" /></label>
        <label class="field">Price (₱) <input class="input" type="number" min="0" step="0.01" [(ngModel)]="f.price" /></label>
        <label class="field">Stock <input class="input" type="number" min="0" step="1" [(ngModel)]="f.stock" /></label>
        <label class="field">Status
          <select class="input" [(ngModel)]="f.active">
            <option [ngValue]="true">Active</option>
            <option [ngValue]="false">Inactive</option>
          </select>
        </label>
      </div>
      <div class="actions" style="margin-top:14px;">
        <button class="btn btn-primary" (click)="save()" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Save Product' }}</button>
        <button class="btn" (click)="cancel()">Cancel</button>
      </div>
    </div>

    <div class="card card-pad" [class.section-gap]="!!editing()">
      <div class="table-wrap" *ngIf="products().length; else empty">
        <table>
          <thead>
            <tr><th>Name</th><th>SKU</th><th>Category</th><th class="right">Price</th><th class="right">Stock</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of products()">
              <td><div style="font-weight:600">{{ p.name }}</div></td>
              <td class="mono muted">{{ p.sku || '-' }}</td>
              <td>{{ p.category || 'General' }}</td>
              <td class="right mono">₱{{ p.price | number:'1.2-2' }}</td>
              <td class="right mono">
                <span [class.low-stock]="p.stock <= 5">{{ p.stock }}</span>
              </td>
              <td><span class="badge" [class.badge-green]="p.active" [class.badge-gray]="!p.active">{{ p.active ? 'Active' : 'Inactive' }}</span></td>
              <td>
                <div class="actions">
                  <button class="btn btn-sm" (click)="edit(p)">Edit</button>
                  <button class="btn btn-sm btn-danger" (click)="remove(p)">Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ng-template #empty><div class="empty">No products yet.</div></ng-template>
    </div>
  `,
  styles: [`.low-stock { color: #c04a4a; font-weight: 700; }`]
})
export class InventoryComponent implements OnInit {
  products = signal<Product[]>([]);
  editing = signal<Partial<Product> | null>(null);
  saving = signal(false);
  search = '';
  message = signal('');
  error = signal('');

  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }

  load() {
    this.api.getProducts(this.search || undefined).subscribe({
      next: (p) => this.products.set(p),
      error: (e) => this.error.set(e?.error?.message || 'Failed to load products')
    });
  }

  startNew() { this.message.set(''); this.error.set(''); this.editing.set({ name: '', sku: '', category: 'General', price: 0, stock: 0, active: true }); }
  edit(p: Product) { this.message.set(''); this.error.set(''); this.editing.set({ ...p }); }
  cancel() { this.editing.set(null); }

  save() {
    const f = this.editing();
    if (!f) return;
    if (!f.name || f.price === undefined || f.stock === undefined) { this.error.set('Name, price, and stock are required.'); return; }
    this.saving.set(true); this.error.set(''); this.message.set('');
    const payload = { name: f.name, sku: f.sku || '', category: f.category || 'General', price: Number(f.price), stock: Number(f.stock), active: !!f.active };
    const req = f.id ? this.api.updateProduct(f.id, payload) : this.api.createProduct(payload);
    req.subscribe({
      next: () => { this.saving.set(false); this.editing.set(null); this.message.set('Product saved.'); this.load(); },
      error: (e) => { this.saving.set(false); this.error.set(e?.error?.message || 'Save failed.'); }
    });
  }

  remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    this.error.set(''); this.message.set('');
    this.api.deleteProduct(p.id).subscribe({
      next: () => { this.message.set('Product deleted.'); this.load(); },
      error: (e) => this.error.set(e?.error?.message || 'Delete failed.')
    });
  }
}
