import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '@org/data';
import { MainNav } from './shell/main-nav/main-nav';
import { TopBar } from './shell/top-bar/top-bar';

@Component({
  imports: [MainNav, RouterOutlet, TopBar],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-signed-in]': 'signedIn()' },
})
export class App {
  private readonly user = inject(AuthService).currentUser;
  protected readonly signedIn = computed(() => this.user() !== null);
}
