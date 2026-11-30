import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The page's heading and what importing does. */
@Component({
  selector: 'lib-lab-import-intro',
  template: `
    <h1>Import lab results</h1>
    <p>
      Results are added to patients' records. Results already imported are
      skipped, and rows that can't be used are listed with the reason.
    </p>
  `,
  styleUrl: './lab-import-intro.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabImportIntro {}
