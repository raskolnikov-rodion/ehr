import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@org/data';
import type { LoginResponse } from '@org/models';
import { ICONS, PageHeader, THEME_STORAGE_KEY } from '@org/ui';
import { axe } from 'vitest-axe';
import { App } from './app';

@Component({ selector: 'app-list-page', template: '' })
class ListPage {
  constructor() {
    inject(PageHeader).show({ title: 'Patients' });
  }
}

@Component({ selector: 'app-record-page', template: '' })
class RecordPage {
  constructor() {
    inject(PageHeader).show({
      title: { familyName: 'Ashworth', givenName: 'Margaret' },
      parents: [{ label: 'Patients', link: '/patients' }],
      mobileTitle: 'Patient record',
      back: { label: 'Back to patients', link: '/patients' },
    });
  }
}

const session: LoginResponse = {
  token: 'token-1',
  user: { id: 'nurse-ariel', name: 'Nurse Ariel Porter', role: 'nurse' },
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  async function render(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: 'login', children: [] },
          { path: 'patients', component: ListPage },
          { path: 'patients/:id', component: RecordPage },
          { path: 'labs/import', children: [] },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  const mainNav = () => element.querySelector('nav[aria-label="Main"]');
  const logOutButtons = () =>
    [...element.querySelectorAll('button')].filter(
      (button) => button.textContent?.trim() === 'Log out',
    );

  async function navigate(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => document.documentElement.removeAttribute('data-theme'));

  describe('signed out', () => {
    beforeEach(render);

    // TC-1: each page owns its h1; the shell shows the brand.
    it('renders the EHR brand', () => {
      expect(element.querySelector('header')?.textContent).toContain('EHR');
      expect(element.querySelector('h1')).toBeNull();
    });

    it('renders a main landmark with a router outlet', () => {
      expect(element.querySelector('main router-outlet')).toBeTruthy();
    });

    it('shows no user or log-out button', () => {
      expect(element.querySelector('header button')).toBeNull();
    });

    // TC-2: the main nav sits outside the header.
    it('shows no navigation', () => {
      expect(mainNav()).toBeNull();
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
      expect(header).toContain('Nurse Ariel Porter');
      expect(header).toContain('nurse');
    });

    // TC-3: the nav is outside the header, and the lab link is "Lab results".
    it('links to the patient list and the lab import page', () => {
      const links = [
        ...element.querySelectorAll<HTMLAnchorElement>(
          'nav[aria-label="Main"] a',
        ),
      ].map((link) => [link.textContent?.trim(), link.getAttribute('href')]);

      expect(links).toEqual([
        ['Patients', '/patients'],
        ['Lab results', '/labs/import'],
      ]);
    });

    // TC-4: one button at every width; CSS moves it, never duplicates it.
    it('has exactly one Log out button, in the header', () => {
      expect(logOutButtons()).toHaveLength(1);
      expect(logOutButtons()[0].closest('header')).toBeTruthy();
    });

    it('logs out and navigates to /login without waiting for the API', async () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

      // TC-4: find Log out by its text.
      logOutButtons()[0].click();
      const logoutRequest = TestBed.inject(HttpTestingController).expectOne(
        '/api/auth/logout',
      );

      // The logout request is still pending.
      expect(navigate).toHaveBeenCalledWith('/login');
      expect(TestBed.inject(AuthService).currentUser()).toBeNull();

      logoutRequest.flush(null, { status: 204, statusText: 'No Content' });
      await fixture.whenStable();

      expect(logOutButtons()).toHaveLength(0);
    });

    it('marks the nav item for the current page', async () => {
      const current = () =>
        [...element.querySelectorAll('nav[aria-label="Main"] a')]
          .filter((link) => link.getAttribute('aria-current') === 'page')
          .map((link) => link.textContent?.trim());

      await navigate('/labs/import');
      expect(current()).toEqual(['Lab results']);

      await navigate('/patients');
      expect(current()).toEqual(['Patients']);

      // The patient record counts as Patients.
      await navigate('/patients/p1');
      expect(current()).toEqual(['Patients']);
    });

    it("shows the page's title", async () => {
      await navigate('/patients');

      const header = element.querySelector('header') as HTMLElement;
      expect(header.querySelector('.title')?.textContent?.trim()).toBe(
        'Patients',
      );
      expect(header.querySelector('.mobile-title')?.textContent?.trim()).toBe(
        'Patients',
      );
      expect(header.querySelector('nav[aria-label="Breadcrumb"]')).toBeNull();
      expect(
        header.querySelector('a[aria-label="Back to patients"]'),
      ).toBeNull();
    });

    it("shows the page's breadcrumb, mobile title and back link", async () => {
      await navigate('/patients/p1');

      const header = element.querySelector('header') as HTMLElement;
      const breadcrumb = header.querySelector('nav[aria-label="Breadcrumb"]');
      const links = [...(breadcrumb?.querySelectorAll('a') ?? [])].map(
        (link) => [link.textContent?.trim(), link.getAttribute('href')],
      );
      expect(links).toEqual([['Patients', '/patients']]);

      const current = breadcrumb?.querySelector('[aria-current="page"]');
      expect(current?.textContent?.trim()).toBe('Ashworth, Margaret');
      expect(header.querySelector('.mobile-title')?.textContent?.trim()).toBe(
        'Patient record',
      );
      expect(
        header
          .querySelector('a[aria-label="Back to patients"]')
          ?.getAttribute('href'),
      ).toBe('/patients');
    });

    it('swaps the theme button between dark and light', async () => {
      const button = () =>
        mainNav()?.querySelector<HTMLButtonElement>('button[aria-label]');
      const icon = () => button()?.querySelector('path')?.getAttribute('d');

      expect(button()?.getAttribute('aria-label')).toBe('Switch to dark theme');
      expect(icon()).toBe(ICONS.moon.paths[0]);

      button()?.click();
      await fixture.whenStable();

      expect(button()?.getAttribute('aria-label')).toBe(
        'Switch to light theme',
      );
      expect(icon()).toBe(ICONS.sun.paths[0]);
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('has no accessibility violations', async () => {
      expect(await axe(element)).toHaveNoViolations();
    });

    it('has no accessibility violations with a breadcrumb', async () => {
      await navigate('/patients/p1');

      expect(await axe(element)).toHaveNoViolations();
    });
  });
});
