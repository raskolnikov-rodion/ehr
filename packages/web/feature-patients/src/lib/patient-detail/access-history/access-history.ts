import { DatePipe, TitleCasePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import type { AuditAction, AuditEvent } from '@org/models';
import {
  Button,
  Chip,
  Disclosure,
  Icon,
  type IconName,
  InlineMessage,
  TimelineItem,
} from '@org/ui';
import { auditActionLabel } from '../../patient-display';

export type AccessHistoryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'loaded'; events: AuditEvent[]; updatedAt: Date };

const AUDIT_ACTION_ICONS: Record<AuditAction, IconName> = {
  'view-list': 'eye',
  'view-patient': 'eye',
  'import-labs': 'flask',
  'create-order': 'clipboard-list',
};

/** A collapsed panel of who has accessed the record, and when. */
@Component({
  selector: 'lib-access-history',
  imports: [
    Button,
    Chip,
    DatePipe,
    Disclosure,
    Icon,
    InlineMessage,
    TimelineItem,
    TitleCasePipe,
  ],
  templateUrl: './access-history.html',
  styleUrl: './access-history.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessHistory {
  readonly history = input.required<AccessHistoryState>();

  /** Whether the panel is now open. */
  readonly toggled = output<boolean>();
  readonly refresh = output<void>();

  protected readonly events = computed(() => {
    const history = this.history();
    if (history.status !== 'loaded') return undefined;
    return history.events.map((event) => ({
      ...event,
      actionLabel: auditActionLabel(event.action),
      icon: AUDIT_ACTION_ICONS[event.action],
    }));
  });

  protected detailsToggled(event: Event): void {
    this.toggled.emit((event.target as HTMLDetailsElement).open);
  }
}
