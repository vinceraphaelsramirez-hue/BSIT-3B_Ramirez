import { Component, computed } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIf],
  template: `
    <div class="app">
      <aside class="sidebar">
        <div class="brand">
          <div class="logo">POS</div>
          <div>
            <div class="brand-title">Point of Sale</div>
            <div class="brand-sub">Store Console</div>
          </div>
        </div>

        <nav class="nav">
          <a routerLink="/pos" routerLinkActive="active">Sell / POS</a>
          <a routerLink="/inventory" routerLinkActive="active" *ngIf="auth.isAdmin()">Inventory</a>
          <a routerLink="/sales" routerLinkActive="active">Sales History</a>
          <a routerLink="/reports" routerLinkActive="active" *ngIf="auth.isAdmin()">Reports</a>
          <a routerLink="/users" routerLinkActive="active" *ngIf="auth.isAdmin()">Users / Roles</a>
        </nav>

        <div class="sidebar-foot">
          <div class="userbox" *ngIf="auth.user() as u">
            <div class="user-name">{{ u.name }}</div>
            <div class="user-meta">{{ u.username }} · <span class="role">{{ u.role }}</span></div>
          </div>
          <button class="btn btn-ghost" (click)="auth.logout()">Logout</button>
        </div>
      </aside>

      <main class="main">
        <header class="topbar">
          <div>
            <div class="page-kicker">Point of Sale</div>
            <div class="page-title">{{ pageTitle() }}</div>
          </div>
          <div class="topbar-right">
            <span class="pill" [class.pill-admin]="auth.isAdmin()" [class.pill-cashier]="!auth.isAdmin()">
              {{ auth.isAdmin() ? 'Admin' : 'Cashier' }}
            </span>
          </div>
        </header>
        <section class="content">
          <router-outlet />
        </section>
      </main>
    </div>
  `,
  styles: [`
    .app { display: grid; grid-template-columns: 260px 1fr; min-height: 100vh; }
    .sidebar { background: #12263a; color: #eef4fb; padding: 20px 16px; display: flex; flex-direction: column; gap: 20px; }
    .brand { display: flex; gap: 12px; align-items: center; padding: 8px 6px 18px; border-bottom: 1px solid rgba(255,255,255,.12); }
    .logo { width: 42px; height: 42px; border-radius: 10px; background: #2ec4b6; color: #082f2d; display:flex; align-items:center; justify-content:center; font-weight: 800; }
    .brand-title { font-weight: 700; font-size: 16px; }
    .brand-sub { font-size: 12px; color: #b9cad8; }
    .nav { display: flex; flex-direction: column; gap: 6px; }
    .nav a { color: #d7e5f2; text-decoration: none; padding: 10px 12px; border-radius: 8px; font-size: 14px; }
    .nav a:hover { background: rgba(255,255,255,.08); }
    .nav a.active { background: #1f3f5c; color: #fff; }
    .sidebar-foot { margin-top: auto; border-top: 1px solid rgba(255,255,255,.12); padding-top: 14px; display:flex; flex-direction:column; gap:10px; }
    .user-name { font-weight: 600; font-size: 14px; }
    .user-meta { font-size: 12px; color: #b9cad8; }
    .role { text-transform: capitalize; }
    .main { background: #f4f7fb; min-width: 0; }
    .topbar { background: #fff; border-bottom: 1px solid #dfe8f1; padding: 18px 24px; display:flex; align-items:center; justify-content:space-between; gap:16px; position: sticky; top: 0; z-index: 2; }
    .page-kicker { font-size: 12px; color: #6a7f93; text-transform: uppercase; letter-spacing: .06em; }
    .page-title { font-size: 22px; font-weight: 700; color: #18324a; margin-top: 2px; }
    .content { padding: 24px; }
    .pill { padding: 6px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .pill-admin { background: #e8f7f5; color: #147a72; }
    .pill-cashier { background: #eef3ff; color: #3f5fb8; }
    .btn { border: 0; border-radius: 8px; padding: 10px 12px; cursor: pointer; font-weight: 600; }
    .btn-ghost { background: rgba(255,255,255,.1); color: #fff; text-align: left; }
    .btn-ghost:hover { background: rgba(255,255,255,.18); }
    @media (max-width: 900px) { .app { grid-template-columns: 1fr; } .sidebar { position: static; } }
  `]
})
export class ShellComponent {
  pageTitle = computed(() => {
    const role = this.auth.user()?.role;
    return role === 'admin' ? 'Admin Dashboard' : 'Cashier Terminal';
  });
  constructor(public auth: AuthService) {}
}
