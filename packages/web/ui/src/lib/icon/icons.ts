/**
 * The redesign's icons (handoff `assets/icons/`): a 24-unit grid, round caps
 * and joins, drawn in `currentColor`. Each icon is stored as path data only,
 * with lines, polylines, circles and rects converted to paths, so the
 * `ehr-icon` component renders them without `innerHTML`.
 */
export interface IconDefinition {
  readonly paths: readonly string[];
  /** Defaults to 2. */
  readonly strokeWidth?: number;
}

export const ICONS = {
  'alert-triangle': {
    paths: [
      'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z',
      'M12 9v4',
      'M12 17h.01',
    ],
  },
  'arrow-left': { paths: ['M19 12H5', 'M12 19l-7-7 7-7'] },
  'arrow-right': { paths: ['M5 12h14', 'M12 5l7 7-7 7'] },
  check: { paths: ['M20 6 9 17l-5-5'] },
  'chevron-down': { paths: ['M6 9l6 6 6-6'] },
  'chevron-right': { paths: ['M9 18l6-6-6-6'] },
  'clipboard-list': {
    paths: [
      'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2',
      'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z',
      'M9 12h6',
      'M9 16h4',
    ],
  },
  eye: {
    paths: [
      'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z',
      'M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
    ],
  },
  file: {
    paths: [
      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z',
      'M14 2v6h6',
    ],
  },
  flask: {
    paths: [
      'M9 3h6',
      'M10 3v6.5L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9.5V3',
      'M7 15h10',
    ],
  },
  lock: {
    paths: [
      'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
      'M7 11V7a5 5 0 0 1 10 0v4',
    ],
  },
  'log-out': {
    paths: [
      'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4',
      'M16 17l5-5-5-5',
      'M21 12H9',
    ],
  },
  moon: { paths: ['M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z'] },
  pulse: { paths: ['M22 12h-4l-3 9L9 3l-3 9H2'], strokeWidth: 2.5 },
  refresh: {
    paths: ['M21 12a9 9 0 1 1-2.64-6.36L21 8', 'M21 3v5h-5'],
  },
  search: {
    paths: ['M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0', 'M21 21l-4.35-4.35'],
  },
  sun: {
    paths: [
      'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
      'M12 2v2',
      'M12 20v2',
      'M4.93 4.93l1.41 1.41',
      'M17.66 17.66l1.41 1.41',
      'M2 12h2',
      'M20 12h2',
      'M4.93 19.07l1.41-1.41',
      'M17.66 6.34l1.41-1.41',
    ],
  },
  upload: {
    paths: [
      'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4',
      'M17 8l-5-5-5 5',
      'M12 3v12',
    ],
  },
  users: {
    paths: [
      'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
      'M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
      'M23 21v-2a4 4 0 0 0-3-3.87',
      'M16 3.13a4 4 0 0 1 0 7.75',
    ],
  },
  x: { paths: ['M18 6 6 18', 'M6 6l12 12'] },
} as const satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof ICONS;

/** The sizes the design uses, in px (SPEC §5). */
export type IconSize = 12 | 14 | 16 | 18 | 20 | 24;
