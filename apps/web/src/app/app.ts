import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '@org/data';
import { PageHeader, ThemeService } from '@org/ui';
import { MainNav } from './shell/main-nav/main-nav';
import { TopBar } from './shell/top-bar/top-bar';

@Component({
  imports: [MainNav, RouterOutlet, TopBar],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-signed-in]': 'user()' },
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);

  protected readonly user = this.auth.currentUser;
  protected readonly theme = this.themeService.theme;
  /** The current page's heading. */
  protected readonly heading = inject(PageHeader).heading;

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected async logout(): Promise<void> {
    // Clears the session at once; the API call is best effort, so don't wait for it.
    void this.auth.logout();
    await this.router.navigateByUrl('/login');
  }
}
