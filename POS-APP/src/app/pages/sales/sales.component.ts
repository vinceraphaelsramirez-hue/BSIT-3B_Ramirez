import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../api.service';
import { Sale } from '../../models';

@Component({
  selector: 'app-sales',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-head">
      <div>
        <h2>Sales / Transactions</h2>
        <p>Review completed transactions and receipts.</p>
      </div>
      <button class="btn" (click)="load()">Refresh</button>
    </div>

    <div *ngIf="error()" class="alert alert-error">{{ error() }}</div>

    <div class="grid-2">
      <div class="card card-pad">
        <h3 class="card-title">Transactions</h3>
        <div class="table-wrap" *ngIf="sales().length; else empty">
          <table>
            <thead>
              <tr><th>Receipt</th><th>Date</th><th>Cashier</th><th class="right">Items</th><th class="right">Total</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of sales()" [class.selected]="selected()?.id === s.id">
                <td class="mono" style="font-size:12px">{{ s.receiptNo }}</td>
                <td>{{ s.createdAt | date:'short' }}</td>
                <td>{{ s.cashier.name }}</td>
                <td class="right mono">{{ itemCount(s) }}</td>
                <td class="right mono" style="font-weight:700">₱{{ s.total | number:'1.2-2' }}</td>
                <td class="right"><button class="btn btn-sm" (click)="select(s)">View</button></td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #empty><div class="empty">No sales recorded yet.</div></ng-template>
      </div>

      <div class="card card-pad">
        <h3 class="card-title">Receipt Details</h3>
        <ng-container *ngIf="selected() as s; else noSel">
          <div class="receipt">
            <div class="receipt-brand">POINT OF SALE</div>
            <div class="receipt-meta">Receipt: {{ s.receiptNo }}</div>
            <div class="receipt-meta">Date: {{ s.createdAt | date:'medium' }}</div>
            <div class="receipt-meta">Cashier: {{ s.cashier.name }} ({{ s.cashier.username }})</div>
            <hr />
            <div class="receipt-line" *ngFor="let i of s.items">
              <div>
                <div>{{ i.name }}</div>
                <div class="muted" style="font-size:12px">{{ i.qty }} x ₱{{ i.price | number:'1.2-2' }}</div>
              </div>
              <div class="mono">₱{{ i.lineTotal | number:'1.2-2' }}</div>
            </div>
            <hr />
            <div class="receipt-line"><span>Subtotal</span><span class="mono">₱{{ s.subtotal | number:'1.2-2' }}</span></div>
            <div class="receipt-line"><span>Discount</span><span class="mono">-₱{{ s.discount | number:'1.2-2' }}</span></div>
            <div class="receipt-line"><span>Tax</span><span class="mono">₱{{ s.tax | number:'1.2-2' }}</span></div>
            <div class="receipt-line total"><span>TOTAL</span><span class="mono">₱{{ s.total | number:'1.2-2' }}</span></div>
            <div class="receipt-line"><span>Cash</span><span class="mono">₱{{ s.payment.amountPaid | number:'1.2-2' }}</span></div>
            <div class="receipt-line"><span>Change</span><span class="mono">₱{{ s.payment.change | number:'1.2-2' }}</span></div>
            <hr />
            <div class="receipt-foot">Status: {{ s.status }} · Payment: {{ s.payment.method }}</div>
          </div>
        </ng-container>
        <ng-template #noSel><div class="empty">Select a transaction to view its receipt.</div></ng-template>
      </div>
    </div>
  `,
  styles: [`
    .selected td { background: #f2faf9; }
    .receipt { max-width: 420px; margin: 0 auto; border: 1px dashed #cfdceb; border-radius: 10px; padding: 18px; background: #fff; }
    .receipt-brand { text-align:center; font-weight: 800; font-size: 18px; letter-spacing: .06em; color: #17324a; }
    .receipt-meta { text-align:center; font-size: 12px; color: #60788d; margin-top: 4px; }
    .receipt hr { border: 0; border-top: 1px dashed #cfdae6; margin: 12px 0; }
    .receipt-line { display:flex; justify-content:space-between; gap:16px; font-size: 13px; margin: 6px 0; }
    .receipt-line.total { font-weight: 800; font-size: 15px; color: #17324a; }
    .receipt-foot { text-align:center; font-size: 12px; color: #60788d; margin-top: 6px; text-transform: capitalize; }
  `]
})
export class SalesComponent implements OnInit {
  sales = signal<Sale[]>([]);
  selected = signal<Sale | null>(null);
  error = signal('');

  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }

  load() {
    this.api.getSales().subscribe({
      next: (s) => { this.sales.set(s); if (s.length && !this.selected()) this.selected.set(s[0]); },
      error: (e) => this.error.set(e?.error?.message || 'Failed to load sales')
    });
  }
  select(s: Sale) { this.selected.set(s); }
  itemCount(s: Sale) { return s.items.reduce((a, i) => a + i.qty, 0); }
}
