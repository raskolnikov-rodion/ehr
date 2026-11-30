import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '@org/ui';

/** The note that opening records is logged. */
@Component({
  selector: 'lib-login-footer',
  imports: [Icon],
  template: `
    <footer class="login-footer">
      <p>
        <ehr-icon name="lock" [size]="14" />
        Records you open are logged in each patient's access history.
      </p>
    </footer>
  `,
  styleUrl: './login-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFooter {}
