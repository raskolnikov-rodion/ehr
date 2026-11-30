import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Count, SectionHeading } from '@org/ui';

/** The panel's heading, with how many orders there are. */
@Component({
  selector: 'lib-orders-heading',
  imports: [Count, SectionHeading],
  template: `
    <div ehrSectionHeading>
      <h2 [id]="headingId()">
        Medication orders
        @if (count() !== undefined) {
          <ehr-count>{{ count() }}</ehr-count>
        }
      </h2>
    </div>
  `,
  styleUrl: './orders-heading.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersHeading {
  /** The heading's `id`, for the region it names. */
  readonly headingId = input.required<string>();
  /** Shown once known. */
  readonly count = input<number>();
}
