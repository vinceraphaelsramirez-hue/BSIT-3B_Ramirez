import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api.service';
import { User } from '../../models';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h2>Users / Roles</h2>
        <p>Manage admin and cashier accounts.</p>
      </div>
    </div>

    <div *ngIf="message()" class="alert alert-success">{{ message() }}</div>
    <div *ngIf="error()" class="alert alert-error">{{ error() }}</div>

    <div class="grid-2">
      <div class="card card-pad">
        <h3 class="card-title">Create User</h3>
        <div class="form-row">
          <label class="field">Full name <input class="input" [(ngModel)]="form.name" /></label>
          <label class="field">Username <input class="input" [(ngModel)]="form.username" /></label>
          <label class="field">Password <input class="input" type="password" [(ngModel)]="form.password" /></label>
          <label class="field">Role
            <select class="input" [(ngModel)]="form.role">
              <option value="cashier">Cashier (sell only)</option>
              <option value="admin">Admin (full access)</option>
            </select>
          </label>
        </div>
        <div class="actions" style="margin-top:14px;">
          <button class="btn btn-primary" (click)="create()" [disabled]="saving()">{{ saving() ? 'Creating...' : 'Create User' }}</button>
        </div>
        <p class="muted" style="font-size:12px;margin-top:12px;">Admins can manage inventory, reports, and users. Cashiers can sell and view sales history.</p>
      </div>

      <div class="card card-pad">
        <h3 class="card-title">Existing Users</h3>
        <div class="table-wrap" *ngIf="users().length; else empty">
          <table>
            <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              <tr *ngFor="let u of users()">
                <td style="font-weight:600">{{ u.name }}</td>
                <td class="mono muted">{{ u.username }}</td>
                <td><span class="badge" [class.badge-blue]="u.role==='admin'" [class.badge-gray]="u.role!=='admin'">{{ u.role }}</span></td>
                <td><span class="badge" [class.badge-green]="u.active !== false" [class.badge-red]="u.active === false">{{ u.active === false ? 'Inactive' : 'Active' }}</span></td>
                <td>
                  <button class="btn btn-sm" (click)="toggleActive(u)">{{ u.active === false ? 'Activate' : 'Deactivate' }}</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ng-template #empty><div class="empty">No users found.</div></ng-template>
      </div>
    </div>
  `,
})
export class UsersComponent implements OnInit {
  users = signal<User[]>([]);
  saving = signal(false);
  message = signal('');
  error = signal('');
  form = { name: '', username: '', password: '', role: 'cashier' as 'admin' | 'cashier' };

  constructor(private api: ApiService) {}
  ngOnInit() { this.load(); }

  load() {
    this.api.getUsers().subscribe({
      next: (u) => this.users.set(u),
      error: (e) => this.error.set(e?.error?.message || 'Failed to load users')
    });
  }

  create() {
    this.error.set(''); this.message.set('');
    if (!this.form.name || !this.form.username || !this.form.password) { this.error.set('Name, username, and password are required.'); return; }
    this.saving.set(true);
    this.api.createUser({ ...this.form }).subscribe({
      next: () => {
        this.saving.set(false);
        this.message.set('User created.');
        this.form = { name: '', username: '', password: '', role: 'cashier' };
        this.load();
      },
      error: (e) => { this.saving.set(false); this.error.set(e?.error?.message || 'Failed to create user.'); }
    });
  }

  toggleActive(u: User) {
    this.error.set(''); this.message.set('');
    this.api.updateUser(u.id, { active: u.active === false ? true : false }).subscribe({
      next: () => { this.message.set('User updated.'); this.load(); },
      error: (e) => this.error.set(e?.error?.message || 'Failed to update user.')
    });
  }
}
