import { Component, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
    <div class="login-wrap">
      <div class="login-card">
        <div class="eyebrow">Point of Sale</div>
        <h1>Sign in</h1>
        <p class="muted">Use an admin or cashier account to continue.</p>

        <form (ngSubmit)="submit()" class="form">
          <label>Username
            <input name="username" [(ngModel)]="username" autocomplete="username" required />
          </label>
          <label>Password
            <input name="password" [(ngModel)]="password" type="password" autocomplete="current-password" required />
          </label>

          <div class="error" *ngIf="error()">{{ error() }}</div>
          <button class="btn-primary" type="submit" [disabled]="loading()">{{ loading() ? 'Signing in...' : 'Sign in' }}</button>
        </form>

        <div class="hint">
          <div><strong>Admin:</strong> admin / admin123</div>
          <div><strong>Cashier:</strong> cashier / cashier123</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrap { min-height: 100vh; display: grid; place-items: center; background: linear-gradient(180deg, #eef5fb 0%, #f7fafc 100%); padding: 24px; }
    .login-card { width: 100%; max-width: 440px; background: #fff; border: 1px solid #dbe7f2; border-radius: 16px; padding: 28px; box-shadow: 0 8px 24px rgba(19, 42, 66, .06); }
    .eyebrow { font-size: 12px; font-weight: 700; color: #2a8f86; text-transform: uppercase; letter-spacing: .08em; }
    h1 { margin: 8px 0 6px; font-size: 30px; color: #17324a; }
    .muted { color: #687f93; margin: 0 0 20px; }
    .form { display: flex; flex-direction: column; gap: 14px; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: #2e465c; font-weight: 600; }
    input { padding: 12px 12px; border: 1px solid #cfdceb; border-radius: 10px; font-size: 14px; background: #fbfdff; }
    input:focus { outline: 2px solid #d7efe9; border-color: #6bb9ae; }
    .btn-primary { margin-top: 6px; padding: 12px 14px; border: 0; border-radius: 10px; background: #1f8f84; color: #fff; font-weight: 700; cursor: pointer; }
    .btn-primary:disabled { opacity: .7; cursor: default; }
    .error { background: #fdebec; color: #a63a3a; padding: 10px 12px; border-radius: 8px; font-size: 13px; }
    .hint { margin-top: 18px; padding-top: 14px; border-top: 1px solid #e6edf4; font-size: 13px; color: #5f7488; display:flex; flex-direction:column; gap:4px; }
  `]
})
export class LoginComponent {
  username = 'admin';
  password = 'admin123';
  loading = signal(false);
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error.set('');
    this.loading.set(true);
    this.auth.login(this.username, this.password).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigateByUrl(res.user.role === 'admin' ? '/pos' : '/pos');
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Login failed. Check your credentials.');
      }
    });
  }
}
