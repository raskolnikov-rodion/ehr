import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@org/data';
import type { LoginResponse } from '@org/models';
import { axe } from 'vitest-axe';
import { App } from './app';

const session: LoginResponse = {
  token: 'token-1',
  user: { id: 'nurse-annie', name: 'Nurse Annie Baines', role: 'nurse' },
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  async function render(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(() => localStorage.clear());

  describe('signed out', () => {
    beforeEach(render);

    it('renders the EHR heading', () => {
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('EHR');
    });

    it('renders a main landmark with a router outlet', () => {
      expect(element.querySelector('main router-outlet')).toBeTruthy();
    });

    it('shows no user or log-out button', () => {
      expect(element.querySelector('header button')).toBeNull();
    });

    it('shows no navigation', () => {
      expect(element.querySelector('header nav')).toBeNull();
    });

    it('has no accessibility violations', async () => {
      expect(await axe(element)).toHaveNoViolations();
    });
  });

  describe('signed in', () => {
    beforeEach(async () => {
      localStorage.setItem('ehr.session', JSON.stringify(session));
      await render();
    });

    it("shows the current user's name and role", () => {
      const header = element.querySelector('header')?.textContent ?? '';
      expect(header).toContain('Nurse Annie Baines');
      expect(header).toContain('nurse');
    });

    it('links to the patient list and the lab import page', () => {
      const links = [
        ...element.querySelectorAll<HTMLAnchorElement>('header nav a'),
      ].map((link) => [link.textContent?.trim(), link.getAttribute('href')]);

      expect(links).toEqual([
        ['Patients', '/patients'],
        ['Import lab results', '/labs/import'],
      ]);
    });

    it('logs out and navigates to /login without waiting for the API', async () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

      element.querySelector<HTMLButtonElement>('header button')?.click();
      const logoutRequest = TestBed.inject(HttpTestingController).expectOne(
        '/api/auth/logout',
      );

      // The logout request is still pending.
      expect(navigate).toHaveBeenCalledWith('/login');
      expect(TestBed.inject(AuthService).currentUser()).toBeNull();

      logoutRequest.flush(null, { status: 204, statusText: 'No Content' });
      await fixture.whenStable();

      expect(element.querySelector('header button')).toBeNull();
    });

    it('has no accessibility violations', async () => {
      expect(await axe(element)).toHaveNoViolations();
    });
  });
});
