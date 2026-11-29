import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

/** A `matchMedia` stand-in whose `change` events the test can fire. */
function fakeDevice(dark: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const media = {
    matches: dark,
    addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) =>
      listeners.add(fn),
    removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) =>
      listeners.delete(fn),
  };
  vi.stubGlobal('matchMedia', () => media);
  return {
    switchTo(theme: 'light' | 'dark') {
      media.matches = theme === 'dark';
      listeners.forEach((fn) =>
        fn({ matches: media.matches } as MediaQueryListEvent),
      );
    },
  };
}

const htmlTheme = () => document.documentElement.getAttribute('data-theme');

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  describe('with nothing saved', () => {
    it('follows a dark device', () => {
      fakeDevice(true);
      const theme = TestBed.inject(ThemeService);

      expect(theme.theme()).toBe('dark');
      expect(htmlTheme()).toBe('dark');
    });

    it('follows a light device', () => {
      fakeDevice(false);
      const theme = TestBed.inject(ThemeService);

      expect(theme.theme()).toBe('light');
      expect(htmlTheme()).toBe('light');
    });

    it('keeps following the device when its setting changes', () => {
      const device = fakeDevice(false);
      const theme = TestBed.inject(ThemeService);

      device.switchTo('dark');

      expect(theme.theme()).toBe('dark');
      expect(htmlTheme()).toBe('dark');
    });
  });

  it('prefers a saved choice over the device', () => {
    fakeDevice(true);
    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    expect(TestBed.inject(ThemeService).theme()).toBe('light');
    expect(htmlTheme()).toBe('light');
  });

  it('ignores a saved value that is not a theme', () => {
    fakeDevice(true);
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });

  it('toggles, saves the choice and sets data-theme on <html>', () => {
    fakeDevice(false);
    const theme = TestBed.inject(ThemeService);

    theme.toggle();

    expect(theme.theme()).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(htmlTheme()).toBe('dark');

    theme.toggle();

    expect(theme.theme()).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(htmlTheme()).toBe('light');
  });

  it('stops following the device once the user has chosen', () => {
    const device = fakeDevice(false);
    const theme = TestBed.inject(ThemeService);

    theme.set('light');
    device.switchTo('dark');

    expect(theme.theme()).toBe('light');
    expect(htmlTheme()).toBe('light');
  });

  it('still switches when storage is blocked', () => {
    fakeDevice(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const theme = TestBed.inject(ThemeService);

    theme.toggle();

    expect(theme.theme()).toBe('dark');
    expect(htmlTheme()).toBe('dark');
  });

  it('leaves the document alone on the server', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const theme = TestBed.inject(ThemeService);

    theme.toggle();

    expect(theme.theme()).toBe('dark');
    expect(htmlTheme()).toBeNull();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});
