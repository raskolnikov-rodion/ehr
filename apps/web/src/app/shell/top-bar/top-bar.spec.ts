import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { User } from '@org/models';
import type { PageHeading } from '@org/ui';
import { axe } from 'vitest-axe';
import { TopBar } from './top-bar';

const nurse: User = {
  id: 'nurse-ariel',
  name: 'Nurse Ariel Porter',
  role: 'nurse',
};
const doctor: User = {
  id: 'dr-nathan',
  name: 'Dr Nathan Harrison',
  role: 'doctor',
};

const record: PageHeading = {
  title: { familyName: 'Ashworth', givenName: 'Margaret' },
  parents: [{ label: 'Patients', link: '/patients' }],
  mobileTitle: 'Patient record',
  back: { label: 'Back to patients', link: '/patients' },
};

// The selector needs a `<header>`, which a fixture's own host isn't.
@Component({
  imports: [TopBar],
  template: `
    <header
      appTopBar
      [user]="user()"
      [heading]="heading()"
      (loggedOut)="loggedOut()"
    ></header>
  `,
})
class Host {
  readonly user = signal<User | null>(nurse);
  readonly heading = signal<PageHeading | null>(null);
  readonly loggedOut = vi.fn();
}

describe('TopBar', () => {
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(Host);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  function show(user: User | null, heading: PageHeading | null = null): void {
    fixture.componentInstance.user.set(user);
    fixture.componentInstance.heading.set(heading);
    fixture.detectChanges();
  }

  const header = () => element.querySelector('header');
  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const breadcrumb = () =>
    element.querySelector('nav[aria-label="Breadcrumb"]');

  describe('signed out', () => {
    it('shows the lockup and pill only, whatever the heading', () => {
      show(null, record);

      expect(header()?.classList).not.toContain('is-signed-in');
      expect(text('.lockup')).toBe('EHR');
      expect(text('ehr-demo-pill')).toBe('Demo environment');
      expect(element.querySelector('button, a, .title')).toBeNull();
    });
  });

  describe('signed in', () => {
    it.each([
      [nurse, 'AP', 'teal'],
      [doctor, 'NH', 'blue'],
    ])('shows who is signed in: $name', (user, initials, tone) => {
      show(user);

      const avatar = element.querySelector<HTMLElement>('ehr-avatar');
      expect(header()?.classList).toContain('is-signed-in');
      expect(text('.who')).toBe(`${user.name} ${user.role}`);
      expect(avatar?.textContent?.trim()).toBe(initials);
      expect(avatar?.dataset['tone']).toBe(tone);
      expect(element.querySelector('.lockup')).toBeNull();
    });

    it('reports logging out', () => {
      element.querySelector<HTMLButtonElement>('.logout')?.click();

      expect(fixture.componentInstance.loggedOut).toHaveBeenCalledOnce();
    });
  });

  describe('the heading', () => {
    it('is left out when there is none', () => {
      expect(element.querySelector('.title')).toBeNull();
      expect(element.querySelector('.mobile-title')).toBeNull();
      expect(element.querySelector('.back')).toBeNull();
      expect(element.querySelector('.logo')).toBeTruthy();
    });

    it('is a title, also used on mobile, when that is all there is', () => {
      show(nurse, { title: 'Patients' });

      expect(text('strong.title')).toBe('Patients');
      expect(text('.mobile-title')).toBe('Patients');
      expect(breadcrumb()).toBeNull();
      expect(element.querySelector('.logo')).toBeTruthy();
    });

    it('uses a name as the mobile title by default', () => {
      show(nurse, { title: record.title });

      expect(text('.title')).toBe('Ashworth, Margaret');
      expect(text('.mobile-title')).toBe('Ashworth, Margaret');
    });

    it('has its own mobile title when given', () => {
      show(nurse, { title: 'Import lab results', mobileTitle: 'Lab results' });

      expect(text('.title')).toBe('Import lab results');
      expect(text('.mobile-title')).toBe('Lab results');
    });

    it('is a breadcrumb ending in the title when it has parents', () => {
      show(nurse, record);

      const links = [...(breadcrumb()?.querySelectorAll('a') ?? [])];
      expect(
        links.map((link) => [link.textContent, link.getAttribute('href')]),
      ).toEqual([['Patients', '/patients']]);
      expect(text('nav [aria-current="page"]')).toBe('Ashworth, Margaret');
    });

    it('has a back link in place of the logo when given', () => {
      show(nurse, record);

      const back = element.querySelector('.back');
      expect(back?.getAttribute('aria-label')).toBe('Back to patients');
      expect(back?.getAttribute('href')).toBe('/patients');
      expect(element.querySelector('.logo')).toBeNull();
    });
  });

  it.each<[string, User | null, PageHeading | null]>([
    ['signed out', null, null],
    ['with a title', nurse, { title: 'Patients' }],
    ['with a breadcrumb', nurse, record],
  ])('has no accessibility violations %s', async (_, user, heading) => {
    show(user, heading);

    expect(await axe(element)).toHaveNoViolations();
  });
});
