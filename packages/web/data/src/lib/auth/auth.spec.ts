import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import type { LoginResponse } from '@org/models';
import { firstValueFrom } from 'rxjs';
import { authGuard } from './auth.guard';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

const session: LoginResponse = {
  token: 'token-1',
  user: { id: 'dr-nathan', name: 'Dr Nathan Harrison', role: 'doctor' },
};

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
    ],
  });
  return {
    auth: TestBed.inject(AuthService),
    http: TestBed.inject(HttpClient),
    httpTesting: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
  };
}

async function signIn(
  auth: AuthService,
  httpTesting: HttpTestingController,
): Promise<void> {
  const login = auth.login('dr-nathan');
  httpTesting.expectOne('/api/auth/login').flush(session);
  await login;
}

describe('auth (web)', () => {
  beforeEach(() => localStorage.clear());

  describe('AuthService', () => {
    it('stores the session after login', async () => {
      const { auth, httpTesting } = setup();

      const login = auth.login('dr-nathan');
      const req = httpTesting.expectOne('/api/auth/login');
      expect(req.request.body).toEqual({ userId: 'dr-nathan' });
      req.flush(session);

      await expect(login).resolves.toEqual(session.user);
      expect(auth.currentUser()).toEqual(session.user);
      expect(JSON.parse(localStorage.getItem('ehr.session') ?? '')).toEqual(
        session,
      );
    });

    it('restores the session from localStorage', () => {
      localStorage.setItem('ehr.session', JSON.stringify(session));

      const { auth } = setup();

      expect(auth.currentUser()).toEqual(session.user);
      expect(auth.token()).toBe('token-1');
    });

    it('ignores a corrupt saved session', () => {
      localStorage.setItem('ehr.session', '{not json');

      const { auth } = setup();

      expect(auth.currentUser()).toBeNull();
    });

    describe('when storage is unavailable', () => {
      afterEach(() => vi.restoreAllMocks());

      it('works in memory if the localStorage getter throws', async () => {
        vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
          throw new DOMException('Access denied', 'SecurityError');
        });

        const { auth, httpTesting } = setup();
        expect(auth.currentUser()).toBeNull();

        await signIn(auth, httpTesting);
        expect(auth.currentUser()).toEqual(session.user);
      });

      it('still signs in if saving the session throws', async () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
          throw new DOMException('Quota exceeded', 'QuotaExceededError');
        });

        const { auth, httpTesting } = setup();
        await signIn(auth, httpTesting);

        expect(auth.currentUser()).toEqual(session.user);
      });
    });

    it('logout clears the session and tells the API with the old token', async () => {
      const { auth, httpTesting } = setup();
      await signIn(auth, httpTesting);

      const logout = auth.logout();
      expect(auth.currentUser()).toBeNull();
      expect(localStorage.getItem('ehr.session')).toBeNull();

      const req = httpTesting.expectOne('/api/auth/logout');
      expect(req.request.headers.get('Authorization')).toBe('Bearer token-1');
      req.flush(null, { status: 204, statusText: 'No Content' });
      await logout;
    });
  });

  describe('authInterceptor', () => {
    it('adds the Bearer token to API requests', async () => {
      const { auth, http, httpTesting } = setup();
      await signIn(auth, httpTesting);

      http.get('/api/anything').subscribe();

      const req = httpTesting.expectOne('/api/anything');
      expect(req.request.headers.get('Authorization')).toBe('Bearer token-1');
    });

    it('does not add the token to non-API requests', async () => {
      const { auth, http, httpTesting } = setup();
      await signIn(auth, httpTesting);

      http.get('https://example.com/x').subscribe();

      const req = httpTesting.expectOne('https://example.com/x');
      expect(req.request.headers.has('Authorization')).toBe(false);
    });

    it('on 401 clears the session and navigates to /login', async () => {
      const { auth, http, httpTesting, router } = setup();
      await signIn(auth, httpTesting);
      const navigate = vi.spyOn(router, 'navigateByUrl');

      const result = firstValueFrom(http.get('/api/anything'));
      httpTesting
        .expectOne('/api/anything')
        .flush(null, { status: 401, statusText: 'Unauthorized' });

      await expect(result).rejects.toMatchObject({ status: 401 });
      expect(auth.currentUser()).toBeNull();
      expect(navigate).toHaveBeenCalledWith('/login');
    });
  });

  describe('authGuard', () => {
    const runGuard = () =>
      TestBed.runInInjectionContext(() =>
        authGuard(
          {} as Parameters<typeof authGuard>[0],
          {} as Parameters<typeof authGuard>[1],
        ),
      );

    it('redirects to /login when signed out', () => {
      const { router } = setup();

      const result = runGuard();

      expect(result).toBeInstanceOf(UrlTree);
      expect(router.serializeUrl(result as UrlTree)).toBe('/login');
    });

    it('allows signed-in users', async () => {
      const { auth, httpTesting } = setup();
      await signIn(auth, httpTesting);

      expect(runGuard()).toBe(true);
    });
  });
});
