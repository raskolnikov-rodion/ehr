import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';

export type Theme = 'light' | 'dark';

/** Keep in sync with the theme script in `apps/web/src/index.html`. */
export const THEME_STORAGE_KEY = 'ehr.theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * The `localStorage` getter throws a SecurityError when browser policy blocks
 * storage. Fall back to following the device.
 */
function getLocalStorage(): Storage | undefined {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
}

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/**
 * The colour theme. A choice the user made is saved on this device; until
 * then the theme follows the device's light or dark setting, live.
 *
 * `index.html` sets `data-theme` before first paint with the same rules, so
 * the page never flashes the wrong theme while the app starts.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly storage = this.browser ? getLocalStorage() : undefined;
  private readonly media = this.browser
    ? globalThis.matchMedia?.(DARK_QUERY)
    : undefined;

  private readonly current = signal<Theme>(this.saved() ?? this.device());
  readonly theme = this.current.asReadonly();

  constructor() {
    this.apply(this.current());

    const followDevice = (event: MediaQueryListEvent) => {
      if (this.saved()) return;
      this.current.set(event.matches ? 'dark' : 'light');
      this.apply(this.current());
    };
    this.media?.addEventListener('change', followDevice);
    inject(DestroyRef).onDestroy(() =>
      this.media?.removeEventListener('change', followDevice),
    );
  }

  toggle(): void {
    this.set(this.current() === 'dark' ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this.current.set(theme);
    try {
      this.storage?.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage is full or blocked: the choice lasts for this page load.
    }
    this.apply(theme);
  }

  private apply(theme: Theme): void {
    if (this.browser) this.root.setAttribute('data-theme', theme);
  }

  private saved(): Theme | null {
    try {
      const value = this.storage?.getItem(THEME_STORAGE_KEY);
      return isTheme(value) ? value : null;
    } catch {
      return null;
    }
  }

  private device(): Theme {
    return this.media?.matches ? 'dark' : 'light';
  }
}
