import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * A surface with a border and rounded corners, on the element that carries
 * the content's semantics (SPEC §4 Panel).
 *
 *     <section ehrPanel aria-labelledby="observations-heading">…</section>
 *     <div ehrPanel flush>…</div>  <!-- no padding: children pad themselves -->
 *
 * Exposes its padding as `--ehr-panel-padding`, so tables and other content
 * can run to its edges.
 */
@Component({
  selector: '[ehrPanel]',
  template: '<ng-content />',
  styleUrl: './panel.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-panel', '[class.ehr-panel-flush]': 'flush()' },
})
export class Panel {
  readonly flush = input(false, { transform: booleanAttribute });
}

/**
 * The row above a panel's content: the heading on the left, and meta text or
 * a small button on the right (SPEC §4 Section heading). Mark meta text with
 * `ehr-section-meta`.
 *
 *     <div ehrSectionHeading>
 *       <h2 id="observations-heading">Observations</h2>
 *       <p class="ehr-section-meta">Last taken 12 Nov 2026, 09:30</p>
 *     </div>
 */
@Component({
  selector: '[ehrSectionHeading]',
  template: '<ng-content />',
  styleUrl: './panel.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-section-heading' },
})
export class SectionHeading {}
