import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api.service';
import { Product, Sale } from '../../models';

interface CartLine { product: Product; qty: number; lineTotal: number; }

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h2>Sell / POS</h2>
        <p>Build a cart, take cash payment, and issue a receipt.</p>
      </div>
      <div class="actions">
        <input class="input" style="min-width:240px" placeholder="Search product or SKU..." [(ngModel)]="search" (ngModelChange)="onSearch()" />
      </div>
    </div>

    <div *ngIf="message()" class="alert alert-success">{{ message() }}</div>
    <div *ngIf="error()" class="alert alert-error">{{ error() }}</div>

    <div class="grid-2">
      <div class="card card-pad">
        <h3 class="card-title">Products</h3>
        <div class="products-grid" *ngIf="filteredProducts().length; else noProducts">
          <button class="product-tile" *ngFor="let p of filteredProducts()" (click)="addToCart(p)" [disabled]="p.stock <= 0 || !p.active">
            <div class="product-top">
              <span class="product-name">{{ p.name }}</span>
              <span class="badge" [class.badge-green]="p.stock > 5" [class.badge-red]="p.stock <= 5">{{ p.stock }} in stock</span>
            </div>
            <div class="product-meta">{{ p.sku || 'No SKU' }} · {{ p.category || 'General' }}</div>
            <div class="product-price">₱{{ p.price | number:'1.2-2' }}</div>
          </button>
        </div>
        <ng-template #noProducts><div class="empty">No products found.</div></ng-template>
      </div>

      <div class="card card-pad">
        <h3 class="card-title">Current Sale</h3>
        <div *ngIf="cart().length; else emptyCart">
          <div class="table-wrap">
            <table>
              <thead><tr><th>Item</th><th class="right">Price</th><th style="width:110px">Qty</th><th class="right">Total</th><th></th></tr></thead>
              <tbody>
                <tr *ngFor="let line of cart(); let i = index">
                  <td><div class="item-name">{{ line.product.name }}</div><div class="muted" style="font-size:12px">{{ line.product.sku }}</div></td>
                  <td class="right mono">₱{{ line.product.price | number:'1.2-2' }}</td>
                  <td>
                    <div class="qty-control">
                      <button class="btn btn-sm" (click)="decQty(i)">-</button>
                      <input class="input qty-input" type="number" min="1" [max]="line.product.stock" [ngModel]="line.qty" (ngModelChange)="setQty(i, $event)" />
                      <button class="btn btn-sm" (click)="incQty(i)">+</button>
                    </div>
                  </td>
                  <td class="right mono">₱{{ line.lineTotal | number:'1.2-2' }}</td>
                  <td class="right"><button class="btn btn-sm btn-danger" (click)="removeLine(i)">✕</button></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="totals">
            <div class="total-row"><span>Subtotal</span><span class="mono">₱{{ subtotal() | number:'1.2-2' }}</span></div>
            <div class="total-row">
              <span>Discount</span>
              <input class="input total-input" type="number" min="0" [(ngModel)]="discount" />
            </div>
            <div class="total-row">
              <span>Tax</span>
              <input class="input total-input" type="number" min="0" [(ngModel)]="tax" />
            </div>
            <div class="total-row grand"><span>Total</span><span class="mono">₱{{ total() | number:'1.2-2' }}</span></div>
            <div class="total-row">
              <span>Cash received</span>
              <input class="input total-input" type="number" min="0" [(ngModel)]="amountPaid" />
            </div>
            <div class="total-row change" [class.negative]="change() < 0">
              <span>Change</span>
              <span class="mono">₱{{ (change() < 0 ? 0 : change()) | number:'1.2-2' }}</span>
            </div>
            <div class="muted" style="font-size:12px; margin-top:4px;" *ngIf="change() < 0">Cash received is less than total.</div>
          </div>

          <div class="actions" style="margin-top:14px;">
            <button class="btn" (click)="clearCart()">Clear</button>
            <button class="btn btn-primary" style="flex:1" (click)="checkout()" [disabled]="checkingOut() || change() < 0 || total() <= 0">
              {{ checkingOut() ? 'Processing...' : 'Complete Sale' }}
            </button>
          </div>
        </div>
        <ng-template #emptyCart><div class="empty">Cart is empty. Click a product to add it.</div></ng-template>
      </div>
    </div>

    <div class="card card-pad section-gap" *ngIf="lastSale() as r">
      <div class="receipt-head">
        <div>
          <h3 class="card-title" style="margin-bottom:4px">Receipt</h3>
          <div class="muted">Transaction recorded successfully.</div>
        </div>
        <button class="btn btn-sm" (click)="printReceipt()">Print</button>
      </div>
      <div class="receipt" id="receipt-print">
        <div class="receipt-brand">POINT OF SALE</div>
        <div class="receipt-meta">Receipt: {{ r.receiptNo }}</div>
        <div class="receipt-meta">Date: {{ r.createdAt | date:'medium' }}</div>
        <div class="receipt-meta">Cashier: {{ r.cashier.name }} ({{ r.cashier.username }})</div>
        <hr />
        <div class="receipt-line" *ngFor="let i of r.items">
          <div>
            <div>{{ i.name }}</div>
            <div class="muted" style="font-size:12px">{{ i.qty }} x ₱{{ i.price | number:'1.2-2' }}</div>
          </div>
          <div class="mono">₱{{ i.lineTotal | number:'1.2-2' }}</div>
        </div>
        <hr />
        <div class="receipt-line"><span>Subtotal</span><span class="mono">₱{{ r.subtotal | number:'1.2-2' }}</span></div>
        <div class="receipt-line"><span>Discount</span><span class="mono">-₱{{ r.discount | number:'1.2-2' }}</span></div>
        <div class="receipt-line"><span>Tax</span><span class="mono">₱{{ r.tax | number:'1.2-2' }}</span></div>
        <div class="receipt-line total"><span>TOTAL</span><span class="mono">₱{{ r.total | number:'1.2-2' }}</span></div>
        <div class="receipt-line"><span>Cash</span><span class="mono">₱{{ r.payment.amountPaid | number:'1.2-2' }}</span></div>
        <div class="receipt-line"><span>Change</span><span class="mono">₱{{ r.payment.change | number:'1.2-2' }}</span></div>
        <hr />
        <div class="receipt-foot">Thank you for your purchase.</div>
      </div>
    </div>
  `,
  styles: [`
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
    .product-tile { text-align: left; border: 1px solid #dbe7f2; background: #fbfdff; border-radius: 12px; padding: 14px; cursor: pointer; display:flex; flex-direction:column; gap:8px; min-height: 120px; }
    .product-tile:hover:not(:disabled) { border-color: #8fcfc5; background: #f4fbfa; }
    .product-tile:disabled { opacity: .55; cursor: default; }
    .product-top { display:flex; justify-content:space-between; gap:8px; align-items:flex-start; }
    .product-name { font-weight: 700; color: #18324a; font-size: 14px; }
    .product-meta { font-size: 12px; color: #6e8296; }
    .product-price { margin-top: auto; font-size: 20px; font-weight: 800; color: #1a7f75; }
    .qty-control { display:flex; align-items:center; gap:6px; }
    .qty-input { width: 58px; padding: 6px 6px; text-align: center; }
    .totals { margin-top: 16px; border-top: 1px solid #e6edf4; padding-top: 12px; display:flex; flex-direction:column; gap:10px; }
    .total-row { display:flex; justify-content:space-between; align-items:center; gap:12px; font-size: 14px; }
    .total-input { width: 140px; text-align: right; }
    .grand { font-size: 18px; font-weight: 800; color: #17324a; padding-top: 8px; border-top: 1px dashed #dbe6f0; }
    .change { font-weight: 700; color: #1f7a5c; }
    .change.negative { color: #b04747; }
    .item-name { font-weight: 600; }
    .receipt-head { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom: 12px; }
    .receipt { max-width: 420px; margin: 0 auto; border: 1px dashed #cfdceb; border-radius: 10px; padding: 18px; background: #fff; }
    .receipt-brand { text-align:center; font-weight: 800; font-size: 18px; letter-spacing: .06em; color: #17324a; }
    .receipt-meta { text-align:center; font-size: 12px; color: #60788d; margin-top: 4px; }
    .receipt hr { border: 0; border-top: 1px dashed #cfdae6; margin: 12px 0; }
    .receipt-line { display:flex; justify-content:space-between; gap:16px; font-size: 13px; margin: 6px 0; }
    .receipt-line.total { font-weight: 800; font-size: 15px; color: #17324a; }
    .receipt-foot { text-align:center; font-size: 12px; color: #60788d; margin-top: 6px; }
    @media print {
      :host ::ng-deep body * { visibility: hidden; }
    }
  `]
})
export class PosComponent implements OnInit {
  products = signal<Product[]>([]);
  cart = signal<CartLine[]>([]);
  search = '';
  discount = 0;
  tax = 0;
  amountPaid = 0;
  loading = signal(false);
  checkingOut = signal(false);
  error = signal('');
  message = signal('');
  lastSale = signal<Sale | null>(null);

  filteredProducts = computed(() => {
    const q = this.search.toLowerCase().trim();
    const list = this.products().filter(p => p.active);
    if (!q) return list;
    return list.filter(p => p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q));
  });
  subtotal = computed(() => this.cart().reduce((s, l) => s + l.lineTotal, 0));
  total = computed(() => Math.max(0, this.subtotal() - Number(this.discount || 0) + Number(this.tax || 0)));
  change = computed(() => Number(this.amountPaid || 0) - this.total());

  constructor(private api: ApiService) {}

  ngOnInit() { this.loadProducts(); }

  loadProducts() {
    this.loading.set(true);
    this.api.getProducts().subscribe({
      next: (p) => { this.products.set(p); this.loading.set(false); },
      error: (e) => { this.error.set(e?.error?.message || 'Failed to load products'); this.loading.set(false); }
    });
  }

  onSearch() { /* computed handles filtering */ }

  addToCart(product: Product) {
    this.error.set(''); this.message.set('');
    const items = [...this.cart()];
    const idx = items.findIndex(l => l.product.id === product.id);
    if (idx >= 0) {
      if (items[idx].qty >= product.stock) { this.error.set(`Only ${product.stock} "${product.name}" in stock.`); return; }
      items[idx] = { ...items[idx], qty: items[idx].qty + 1, lineTotal: (items[idx].qty + 1) * items[idx].product.price };
    } else {
      items.push({ product, qty: 1, lineTotal: product.price });
    }
    this.cart.set(items);
  }

  incQty(i: number) {
    const items = [...this.cart()];
    const line = items[i];
    if (line.qty >= line.product.stock) { this.error.set(`Only ${line.product.stock} in stock.`); return; }
    items[i] = { ...line, qty: line.qty + 1, lineTotal: (line.qty + 1) * line.product.price };
    this.cart.set(items);
  }
  decQty(i: number) {
    const items = [...this.cart()];
    const line = items[i];
    if (line.qty <= 1) { this.removeLine(i); return; }
    items[i] = { ...line, qty: line.qty - 1, lineTotal: (line.qty - 1) * line.product.price };
    this.cart.set(items);
  }
  setQty(i: number, val: any) {
    const items = [...this.cart()];
    const line = items[i];
    let qty = Math.floor(Number(val) || 1);
    if (qty < 1) qty = 1;
    if (qty > line.product.stock) { qty = line.product.stock; this.error.set(`Qty capped to available stock (${line.product.stock}).`); }
    items[i] = { ...line, qty, lineTotal: qty * line.product.price };
    this.cart.set(items);
  }
  removeLine(i: number) { this.cart.set(this.cart().filter((_, idx) => idx !== i)); }
  clearCart() { this.cart.set([]); this.discount = 0; this.tax = 0; this.amountPaid = 0; this.error.set(''); }

  checkout() {
    this.error.set(''); this.message.set('');
    if (!this.cart().length) return;
    if (this.change() < 0) { this.error.set('Cash received is less than total.'); return; }
    this.checkingOut.set(true);
    const payload = {
      items: this.cart().map(l => ({ productId: l.product.id, qty: l.qty })),
      paymentMethod: 'cash' as const,
      amountPaid: Number(this.amountPaid),
      discount: Number(this.discount || 0),
      tax: Number(this.tax || 0),
    };
    this.api.createSale(payload).subscribe({
      next: (sale) => {
        this.lastSale.set(sale);
        this.message.set(`Sale completed. Receipt ${sale.receiptNo}. Change: ₱${sale.payment.change.toFixed(2)}`);
        this.clearCart();
        this.loadProducts(); // refresh stock
        this.checkingOut.set(false);
      },
      error: (e) => {
        this.error.set(e?.error?.message || 'Checkout failed.');
        this.checkingOut.set(false);
        this.loadProducts();
      }
    });
  }

  printReceipt() {
    const sale = this.lastSale();
    if (!sale) return;
    const w = window.open('', '_blank', 'width=420,height=700');
    if (!w) return;
    const rows = sale.items.map(i => `<tr><td>${i.name}<br><small>${i.qty} x ₱${i.price.toFixed(2)}</small></td><td style="text-align:right">₱${i.lineTotal.toFixed(2)}</td></tr>`).join('');
    w.document.write(`<!doctype html><html><head><title>Receipt ${sale.receiptNo}</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;color:#111} h2{text-align:center;margin:0} p{margin:4px 0;text-align:center;font-size:12px;color:#555} table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px} td{padding:6px 0;border-bottom:1px dashed #ddd;vertical-align:top} .totals td{border:0;padding:3px 0} .grand{font-weight:bold;font-size:16px} hr{border:0;border-top:1px dashed #999;margin:10px 0} .foot{text-align:center;font-size:12px;color:#555;margin-top:12px}</style>
      </head><body>
      <h2>POINT OF SALE</h2>
      <p>Receipt: ${sale.receiptNo}</p><p>${new Date(sale.createdAt).toLocaleString()}</p><p>Cashier: ${sale.cashier.name}</p>
      <hr/><table>${rows}</table><hr/>
      <table class="totals">
        <tr><td>Subtotal</td><td style="text-align:right">₱${sale.subtotal.toFixed(2)}</td></tr>
        <tr><td>Discount</td><td style="text-align:right">-₱${sale.discount.toFixed(2)}</td></tr>
        <tr><td>Tax</td><td style="text-align:right">₱${sale.tax.toFixed(2)}</td></tr>
        <tr class="grand"><td>TOTAL</td><td style="text-align:right">₱${sale.total.toFixed(2)}</td></tr>
        <tr><td>Cash</td><td style="text-align:right">₱${sale.payment.amountPaid.toFixed(2)}</td></tr>
        <tr><td>Change</td><td style="text-align:right">₱${sale.payment.change.toFixed(2)}</td></tr>
      </table>
      <div class="foot">Thank you for your purchase.</div>
      <script>window.print()</script></body></html>`);
    w.document.close();
  }
}
