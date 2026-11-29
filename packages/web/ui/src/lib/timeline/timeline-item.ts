import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';

/**
 * One entry in a timeline list: an icon in a circle, then the content (SPEC §4
 * Timeline item). Put the role chip and time in an `ehr-timeline-meta` row.
 *
 *     <ol aria-label="Access history">
 *       <li ehrTimelineItem icon="eye">
 *         <p><strong>Ariel Park</strong> viewed the record</p>
 *         <p class="ehr-timeline-meta">
 *           <ehr-chip tone="teal" size="sm">nurse</ehr-chip>
 *           <time datetime="…">12 Nov 2026, 10:15:02</time>
 *         </p>
 *       </li>
 *     </ol>
 */
@Component({
  selector: 'li[ehrTimelineItem]',
  imports: [Icon],
  template: `
    <span class="ehr-timeline-dot">
      <ehr-icon [name]="icon()" [size]="14" />
    </span>
    <div class="ehr-timeline-body"><ng-content /></div>
  `,
  styleUrl: './timeline-item.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-timeline-item' },
})
export class TimelineItem {
  readonly icon = input.required<IconName>();
}
