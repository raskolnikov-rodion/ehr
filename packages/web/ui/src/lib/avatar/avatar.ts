import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

export type AvatarSize = 32 | 36 | 56 | 72;

/** Blue by default; teal for nurses. */
export type AvatarTone = 'blue' | 'teal';

/**
 * A circle of initials. Always `aria-hidden`: the name it stands for is
 * written next to it (SPEC §4 Avatar).
 */
@Component({
  selector: 'ehr-avatar',
  template: '{{ initials() }}',
  styleUrl: './avatar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ehr-avatar',
    'aria-hidden': 'true',
    '[attr.data-size]': 'size()',
    '[attr.data-tone]': 'tone()',
  },
})
export class Avatar {
  readonly initials = input.required<string>();
  readonly size = input<AvatarSize>(36);
  readonly tone = input<AvatarTone>('blue');
}
