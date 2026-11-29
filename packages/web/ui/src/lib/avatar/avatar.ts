import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

export type AvatarSize = 32 | 36 | 56 | 72;

/** Blue by default; teal for nurses; `chrome` on the dark rail. */
export type AvatarTone = 'blue' | 'teal' | 'chrome';

/** Titles that come before a user's name and aren't part of their initials. */
const TITLES = new Set(['dr', 'nurse']);

/**
 * A user's initials: the first letters of their first and last names, after
 * any leading title. "Dr Nathan Harrison" is "NH"; "Nurse Ariel Porter", "AP".
 */
export function userInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  while (words.length > 1 && TITLES.has(words[0].toLowerCase())) {
    words.shift();
  }
  if (words.length === 0) return '';
  const first = words[0];
  const last = words[words.length - 1];
  return (words.length === 1 ? first[0] : first[0] + last[0]).toUpperCase();
}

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
