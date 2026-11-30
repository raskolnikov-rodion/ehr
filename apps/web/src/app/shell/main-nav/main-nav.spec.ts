import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { User } from '@org/models';
import { ICONS, type Theme } from '@org/ui';
import { axe } from 'vitest-axe';
import { MainNav } from './main-nav';

// The selector needs a `<nav>`, which a fixture's own host isn't.
@Component({
  imports: [MainNav],
  template: `
    <nav
      appMainNav
      aria-label="Main"
      [user]="user()"
      [theme]="theme()"
      (themeToggled)="toggled()"
    ></nav>
  `,
})
class Host {
  readonly user = signal<User>({
    id: 'nurse-ariel',
    name: 'Nurse Ariel Porter',
    role: 'nurse',
  });
  readonly theme = signal<Theme>('light');
  readonly toggled = vi.fn();
}

describe('MainNav', () => {
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'patients', children: [] },
          { path: 'patients/:id', children: [] },
          { path: 'labs/import', children: [] },
        ]),
      ],
    });
    fixture = TestBed.createComponent(Host);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  const links = () => [...element.querySelectorAll('a')];
  const themeButton = () => element.querySelector('button');

  it('links to the patients and lab results', () => {
    expect(
      links().map((link) => [
        link.textContent?.trim(),
        link.getAttribute('href'),
      ]),
    ).toEqual([
      ['Patients', '/patients'],
      ['Lab results', '/labs/import'],
    ]);
  });

  it.each([
    ['/patients', 'Patients'],
    ['/patients/pat-001', 'Patients'],
    ['/labs/import', 'Lab results'],
  ])('marks the current page at %s', async (url, name) => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await fixture.whenStable();
    fixture.detectChanges();

    const current = links().filter(
      (link) => link.getAttribute('aria-current') === 'page',
    );
    expect(current.map((link) => link.textContent?.trim())).toEqual([name]);
  });

  it("shows the user's initials, and follows the user", () => {
    const initials = () =>
      element.querySelector('ehr-avatar')?.textContent?.trim();
    expect(initials()).toBe('AP');

    fixture.componentInstance.user.set({
      id: 'dr-nathan',
      name: 'Dr Nathan Harrison',
      role: 'doctor',
    });
    fixture.detectChanges();

    expect(initials()).toBe('NH');
  });

  it.each([
    ['light', 'Switch to dark theme', 'moon'],
    ['dark', 'Switch to light theme', 'sun'],
  ] as const)('offers the other theme when it is %s', (theme, label, icon) => {
    fixture.componentInstance.theme.set(theme);
    fixture.detectChanges();

    expect(themeButton()?.getAttribute('aria-label')).toBe(label);
    expect(themeButton()?.querySelector('path')?.getAttribute('d')).toBe(
      ICONS[icon].paths[0],
    );
  });

  it('reports toggling the theme, and leaves changing it to its parent', () => {
    themeButton()?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.toggled).toHaveBeenCalledOnce();
    expect(themeButton()?.getAttribute('aria-label')).toBe(
      'Switch to dark theme',
    );
  });

  it('has no accessibility violations', async () => {
    expect(await axe(element)).toHaveNoViolations();
  });
});
