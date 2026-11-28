import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  computed,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import type { LoginResponse, User } from '@org/models';
import { firstValueFrom } from 'rxjs';

const STORAGE_KEY = 'ehr.session';

/**
 * The `localStorage` getter throws a SecurityError when browser policy blocks
 * storage. Fall back to keeping the session in memory only.
 */
function getLocalStorage(): Storage | undefined {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = isPlatformBrowser(inject(PLATFORM_ID))
    ? getLocalStorage()
    : undefined;

  private readonly session = signal<LoginResponse | null>(this.restore());

  readonly currentUser = computed<User | null>(
    () => this.session()?.user ?? null,
  );
  readonly token = computed(() => this.session()?.token ?? null);

  async login(userId: string): Promise<User> {
    const session = await firstValueFrom(
      this.http.post<LoginResponse>('/api/auth/login', { userId }),
    );
    this.setSession(session);
    return session.user;
  }

  /** Ends the session locally straight away; telling the API is best effort. */
  async logout(): Promise<void> {
    const token = this.token();
    if (!token) return;
    this.clearSession();
    await firstValueFrom(
      this.http.post('/api/auth/logout', null, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ).catch(() => undefined);
  }

  clearSession(): void {
    this.setSession(null);
  }

  private setSession(session: LoginResponse | null): void {
    this.session.set(session);
    try {
      if (session) {
        this.storage?.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        this.storage?.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage is full or blocked: the session still works for this page load.
    }
  }

  private restore(): LoginResponse | null {
    try {
      const saved = this.storage?.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as LoginResponse) : null;
    } catch {
      return null;
    }
  }
}
