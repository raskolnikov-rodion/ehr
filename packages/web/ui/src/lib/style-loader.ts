import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  Type,
} from '@angular/core';

/**
 * Adds a directive's stylesheet to the page the first time the directive is
 * used.
 *
 * Directives can't have styles. Each styled directive in this library has a
 * template-less component with `ViewEncapsulation.None` that holds them;
 * creating that component once registers its styles globally. The component
 * is never attached to the DOM. This keeps every stylesheet inside the
 * per-component style budget, and keeps feature libraries from copying looks.
 */
@Injectable({ providedIn: 'root' })
export class StyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private readonly loaded = new Map<Type<unknown>, ComponentRef<unknown>>();

  constructor() {
    inject(ApplicationRef).onDestroy(() => {
      this.loaded.forEach((ref) => ref.destroy());
      this.loaded.clear();
    });
  }

  load(styles: Type<unknown>): void {
    if (this.loaded.has(styles)) return;
    this.loaded.set(
      styles,
      createComponent(styles, { environmentInjector: this.injector }),
    );
  }
}
