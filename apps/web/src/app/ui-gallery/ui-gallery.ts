import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  AllergyAlert,
  Avatar,
  Button,
  Chip,
  Count,
  DemoPill,
  Disclosure,
  FieldError,
  FieldInput,
  FieldLabel,
  FileField,
  FlaggedPipe,
  Icon,
  IconButton,
  ICONS,
  type IconName,
  InlineMessage,
  Panel,
  SearchField,
  SectionHeading,
  SegmentedControl,
  SplitBar,
  type SplitSegment,
  StepLabel,
  Table,
  ThemeService,
  TimelineItem,
  Tooltip,
} from '@org/ui';

/**
 * Every @org/ui component in its states, for checking the look in both themes
 * and at both widths. Development builds only: see `app.routes.ts`.
 */
@Component({
  selector: 'app-ui-gallery',
  imports: [
    AllergyAlert,
    Avatar,
    Button,
    Chip,
    Count,
    DemoPill,
    Disclosure,
    FieldError,
    FieldInput,
    FieldLabel,
    FileField,
    FlaggedPipe,
    Icon,
    IconButton,
    InlineMessage,
    Panel,
    SearchField,
    SectionHeading,
    SegmentedControl,
    SplitBar,
    StepLabel,
    Table,
    TimelineItem,
    Tooltip,
  ],
  templateUrl: './ui-gallery.html',
  styleUrl: './ui-gallery.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiGallery {
  protected readonly theme = inject(ThemeService);
  protected readonly themeLabel = computed(() =>
    this.theme.theme() === 'dark'
      ? 'Switch to light theme'
      : 'Switch to dark theme',
  );

  protected readonly icons = Object.keys(ICONS) as IconName[];
  protected readonly busy = signal(false);
  protected readonly fileName = signal<string | null>('lab-a.csv');

  protected readonly patients = [
    {
      id: 'pat-001',
      initials: 'AM',
      name: 'Ashworth, Margaret',
      nhs: '999 000 0018',
      dob: '14 Jun 1941',
      age: 85,
    },
    {
      id: 'pat-002',
      initials: 'OD',
      name: 'Okonkwo, Daniel',
      nhs: '999 000 0026',
      dob: '2 Nov 1978',
      age: 48,
    },
  ];

  protected readonly rejected = [
    { row: 10, reason: 'Unknown test code "CRP"' },
    { row: 12, reason: 'Value "haemolysed" is not a number' },
    { row: 15, reason: 'Expected 8 columns, found 5' },
  ];

  protected readonly summary: SplitSegment[] = [
    { label: 'Accepted', count: 8, tone: 'success' },
    { label: 'Duplicates', count: 1, tone: 'neutral' },
    { label: 'Rejected', count: 2, tone: 'error' },
  ];

  protected toggleFile(): void {
    this.fileName.update((name) => (name ? null : 'lab-a.csv'));
  }
}
