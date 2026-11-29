import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { Icon } from '../icon/icon';

/** `alert` when allergies are recorded; `neutral` for "No known allergies". */
export type AllergyAlertTone = 'alert' | 'neutral';

/**
 * The allergies box in the profile (SPEC §4 Allergy alert). Use it on the
 * existing region, so it stays a region named by its heading; the heading is
 * the "Allergies" label, and the allergies stay a list, shown comma-separated.
 * Never hide the box: with none recorded, use the neutral tone.
 *
 *     <section class="patient-allergies" aria-labelledby="allergies-heading"
 *              ehrAllergyAlert [tone]="allergies.length ? 'alert' : 'neutral'">
 *       <h2 id="allergies-heading">Allergies</h2>
 *       <ul><li>Penicillin</li><li>Latex</li></ul>
 *     </section>
 */
@Component({
  selector: '[ehrAllergyAlert]',
  imports: [Icon],
  template: `
    @if (tone() === 'alert') {
      <ehr-icon name="alert-triangle" [size]="20" />
    }
    <div class="ehr-allergy-alert-content"><ng-content /></div>
  `,
  styleUrl: './allergy-alert.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-allergy-alert', '[attr.data-tone]': 'tone()' },
})
export class AllergyAlert {
  readonly tone = input<AllergyAlertTone>('alert');
}
