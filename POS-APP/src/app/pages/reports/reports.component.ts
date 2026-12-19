import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api.service';
import { DailyReport, ReportSummary } from '../../models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h2>Reports</h2>
        <p>Daily/period sales performance and top-selling items.</p>
      </div>
      <div class="actions">
        <label class="field" style="min-width:170px">From <input class="input" type="date" [(ngModel)]="from" /></label>
        <label class="field" style="min-width:170px">To <input class="input" type="date" [(ngModel)]="to" /></label>
        <button class="btn btn-primary" style="align-self:flex-end" (click)="load()">Apply</button>
        <button class="btn" style="align-self:flex-end" (click)="clearRange()">Clear</button>
      </div>
    </div>

    <div *ngIf="error()" class="alert alert-error">{{ error() }}</div>

    <div class="grid-4" *ngIf="summary() as s">
      <div class="card stat"><div class="stat-label">Total Sales</div><div class="stat-value mono">₱{{ s.totals.totalSales | number:'1.2-2' }}</div><div class="stat-sub">Gross completed sales</div></div>
      <div class="card stat"><div class="stat-label">Transactions</div><div class="stat-value mono">{{ s.totals.transactions }}</div><div class="stat-sub">Completed checkouts</div></div>
      <div class="card stat"><div class="stat-label">Items Sold</div><div class="stat-value mono">{{ s.totals.itemsSold }}</div><div class="stat-sub">Units sold</div></div>
      <div class="card stat"><div class="stat-label">Average Sale</div><div class="stat-value mono">₱{{ s.totals.averageSale | number:'1.2-2' }}</div><div class="stat-sub">Per transaction</div></div>
    </div>

    <div class="grid-2 section-gap">
      <div class="card card-pad">
        <h3 class="card-title">Top Selling Items</h3>
        <div class="table-wrap" *ngIf="summary()?.topItems?.length; else noTop">
          <table>
            <thead><tr><th>#</th><th>Product</th><th>SKU</th><th class="right">Qty Sold</th><th class="right">Revenue</th></tr></thead>
            <tbody>
              <tr *ngFor="let item of summary()!.topItems; let i = index">
                <td class="muted mono">{{ i + 1 }}</td>
                <td style="font-weight:600">{{ item.name }}</td>
                <td class="mono muted">{{ item.sku || '-' }}</td>
                <td class="right mono">{{ item.qty }}</td>
                <td class="right mono">₱{{ item.revenue | number:'1.2-2' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #noTop><div class="empty">No sales data for this period.</div></ng-template>
      </div>

      <div class="card card-pad">
        <h3 class="card-title">Daily Sales</h3>
        <div class="table-wrap" *ngIf="daily()?.days?.length; else noDaily">
          <table>
            <thead><tr><th>Date</th><th class="right">Transactions</th><th class="right">Items</th><th class="right">Total Sales</th></tr></thead>
            <tbody>
              <tr *ngFor="let d of daily()!.days">
                <td style="font-weight:600">{{ d.date }}</td>
                <td class="right mono">{{ d.transactions }}</td>
                <td class="right mono">{{ d.itemsSold }}</td>
                <td class="right mono">₱{{ d.totalSales | number:'1.2-2' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #noDaily><div class="empty">No daily data for this period.</div></ng-template>
      </div>
    </div>
  `,
})
export class ReportsComponent implements OnInit {
  summary = signal<ReportSummary | null>(null);
  daily = signal<DailyReport | null>(null);
  error = signal('');
  from = '';
  to = '';

  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }

  load() {
    this.error.set('');
    const from = this.from ? new Date(this.from + 'T00:00:00').toISOString() : undefined;
    const to = this.to ? new Date(this.to + 'T23:59:59.999').toISOString() : undefined;
    this.api.getSummary(from, to).subscribe({
      next: (s) => this.summary.set(s),
      error: (e) => this.error.set(e?.error?.message || 'Failed to load summary report')
    });
    this.api.getDaily(from, to).subscribe({
      next: (d) => this.daily.set(d),
      error: (e) => this.error.set(e?.error?.message || 'Failed to load daily report')
    });
  }

  clearRange() { this.from = ''; this.to = ''; this.load(); }
}
