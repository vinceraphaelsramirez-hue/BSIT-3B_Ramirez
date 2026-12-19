import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { User } from './models';

interface LoginResponse { token: string; user: User; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSignal = signal<User | null>(this.readUser());
  user = this.userSignal.asReadonly();
  isLoggedIn = computed(() => !!this.userSignal());
  isAdmin = computed(() => this.userSignal()?.role === 'admin');
  isCashier = computed(() => this.userSignal()?.role === 'cashier');

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string) {
    return this.http.post<LoginResponse>('/api/auth/login', { username, password }).pipe(
      tap((res) => {
        localStorage.setItem('pos_token', res.token);
        localStorage.setItem('pos_user', JSON.stringify(res.user));
        this.userSignal.set(res.user);
      })
    );
  }

  logout() {
    localStorage.removeItem('pos_token');
    localStorage.removeItem('pos_user');
    this.userSignal.set(null);
    this.router.navigateByUrl('/login');
  }

  getToken() { return localStorage.getItem('pos_token'); }

  private readUser(): User | null {
    const raw = localStorage.getItem('pos_user');
    if (!raw) return null;
    try { return JSON.parse(raw) as User; } catch { return null; }
  }
}
