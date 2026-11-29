import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { ButtonStyles } from '../button/button';
import { Icon } from '../icon/icon';
import { StyleLoader } from '../style-loader';

/**
 * A file row around a native file input (SPEC §4 File field).
 *
 * The projected input keeps its `id`, `accept`, label and
 * `aria-describedby`, and stays the control keyboard and screen reader users
 * reach: it's visually hidden, not removed, and the row shows its focus. The
 * visible "Choose file" or "Change" is a `<label>` for it, styled as a small
 * tertiary button, that pointer users click; it's `aria-hidden`, so it adds
 * nothing to the input's accessible name.
 *
 *     <ehr-file-field inputId="lab-file" [fileName]="file?.name"
 *                     hint="Ready to import">
 *       <input id="lab-file" type="file" accept=".csv" … />
 *     </ehr-file-field>
 */
@Component({
  selector: 'ehr-file-field',
  imports: [Icon],
  template: `
    <span class="ehr-file-field-tile">
      <ehr-icon name="file" [size]="18" />
    </span>
    @if (fileName(); as name) {
      <span class="ehr-file-field-text">
        <span class="ehr-file-field-name">{{ name }}</span>
        <span class="ehr-file-field-hint">{{ hint() }}</span>
      </span>
    }
    <label
      class="ehr-btn ehr-file-field-action"
      data-variant="tertiary"
      data-size="sm"
      aria-hidden="true"
      [attr.for]="inputId()"
    >
      {{ fileName() ? 'Change' : 'Choose file' }}
    </label>
    <ng-content />
  `,
  styleUrl: './file-field.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-file-field' },
})
export class FileField {
  /** The `id` of the projected file input. */
  readonly inputId = input.required<string>();
  /** The chosen file's name; none shows only "Choose file". */
  readonly fileName = input<string | null | undefined>(null);
  /** The line under the file name, such as "Ready to import". */
  readonly hint = input('');

  constructor() {
    inject(StyleLoader).load(ButtonStyles);
  }
}
