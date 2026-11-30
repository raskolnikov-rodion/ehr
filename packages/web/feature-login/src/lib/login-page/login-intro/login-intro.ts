import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The sign-in page's heading and lead. */
@Component({
  selector: 'lib-login-intro',
  template: `
    <h1 [id]="headingId()">Who's signing in?</h1>
    <p class="login-lead">This is a demo. Choose a user to sign in as.</p>
  `,
  styleUrl: './login-intro.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginIntro {
  /** The heading's `id`, for the region it names. */
  readonly headingId = input.required<string>();
}
