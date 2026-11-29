import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { Icon } from '../icon/icon';
import type { IconName } from '../icon/icons';

export type MessageTone = 'error' | 'success' | 'info';

const ICON_FOR: Record<MessageTone, IconName | null> = {
  error: 'alert-triangle',
  success: 'check',
  info: null,
};

/**
 * An inline message inside the panel it belongs to (SPEC §4 Inline message).
 * Put it on the existing alert or status element, so its role and text stay:
 *
 *     <p role="alert" ehrMessage="error">Could not load patients. …</p>
 *
 * For a live region that has to stay in the page while empty, put the message
 * inside it instead, rendered only while there's text.
 */
@Component({
  selector: '[ehrMessage]',
  imports: [Icon],
  template: `
    @if (icon(); as name) {
      <ehr-icon class="ehr-message-icon" [name]="name" />
    }
    <span class="ehr-message-text"><ng-content /></span>
  `,
  styleUrl: './message.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-message', '[attr.data-tone]': 'tone()' },
})
export class InlineMessage {
  readonly tone = input.required<MessageTone>({ alias: 'ehrMessage' });

  protected readonly icon = computed(() => ICON_FOR[this.tone()]);
}

/**
 * A field's error, under its input. Keep the `id` the input's
 * `aria-describedby` points at on this element.
 *
 *     <p id="drug-error" ehrFieldError>Enter a drug.</p>
 */
@Component({
  selector: '[ehrFieldError]',
  imports: [Icon],
  template: `
    <ehr-icon name="alert-triangle" [size]="14" />
    <span><ng-content /></span>
  `,
  styleUrl: './message.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-field-error' },
})
export class FieldError {}
