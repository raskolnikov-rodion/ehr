import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { LabsService } from '@org/data';
import { InlineMessage, PageHeader } from '@org/ui';
import type { LabId, LabImportResult } from '@org/models';
import { firstValueFrom } from 'rxjs';
import {
  type ChosenFile,
  LabImportForm,
  type LabOption,
} from './lab-import-form/lab-import-form';
import { LabImportIntro } from './lab-import-intro/lab-import-intro';
import { LabImportSummary } from './lab-import-summary/lab-import-summary';

interface Lab extends LabOption {
  /** The name of the lab's example file. */
  example: string;
}

const LABS: readonly Lab[] = [
  {
    id: 'lab-a',
    name: 'Lab A',
    format: 'CSV',
    accept: '.csv,text/csv',
    example: 'lab-a.csv',
  },
  {
    id: 'lab-b',
    name: 'Lab B',
    format: 'JSON',
    accept: '.json,application/json',
    example: 'lab-b.json',
  },
];

/** The file to import: one the user chose, or the lab's example file. */
type Source = { kind: 'file'; file: File } | { kind: 'example' };

type ImportState =
  | { status: 'idle' }
  | { status: 'importing' }
  | { status: 'error'; message: string }
  | { status: 'done'; result: LabImportResult; fileName: string };

@Component({
  selector: 'lib-lab-import-page',
  imports: [InlineMessage, LabImportForm, LabImportIntro, LabImportSummary],
  templateUrl: './lab-import-page.html',
  styleUrl: './lab-import-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabImportPage {
  private readonly labsService = inject(LabsService);

  constructor() {
    inject(PageHeader).show({
      title: 'Import lab results',
      mobileTitle: 'Lab results',
    });
  }

  protected readonly labs = LABS;

  private readonly labId = signal<LabId>('lab-a');
  protected readonly lab = computed(
    () => LABS.find((lab) => lab.id === this.labId()) ?? LABS[0],
  );
  private readonly source = signal<Source | undefined>(undefined);
  /** Set when Import is pressed with no file chosen. */
  protected readonly missingFile = signal(false);
  protected readonly state = signal<ImportState>({ status: 'idle' });

  /** What the file field shows: the chosen file, or the example's name. */
  protected readonly chosen = computed((): ChosenFile | undefined => {
    const source = this.source();
    if (!source) return undefined;
    return source.kind === 'file'
      ? { name: source.file.name, hint: 'Ready to import' }
      : {
          name: this.lab().example,
          hint: `Example file for ${this.lab().name}`,
        };
  });

  protected readonly statusMessage = computed(() => {
    switch (this.state().status) {
      case 'importing':
        return 'Importing…';
      case 'done':
        return 'Import finished.';
      default:
        return '';
    }
  });

  protected chooseLab(labId: LabId): void {
    this.labId.set(labId);
  }

  protected chooseFile(file: File | undefined): void {
    this.source.set(file ? { kind: 'file', file } : undefined);
    this.missingFile.set(false);
  }

  protected useExample(): void {
    this.source.set({ kind: 'example' });
    this.missingFile.set(false);
  }

  protected async importResults(): Promise<void> {
    if (this.state().status === 'importing') return;

    const source = this.source();
    if (!source) {
      this.missingFile.set(true);
      return;
    }

    const labId = this.labId();
    this.state.set({ status: 'importing' });
    try {
      const { name, text } =
        source.kind === 'example'
          ? await firstValueFrom(this.labsService.exampleFile(labId))
          : { name: source.file.name, text: await source.file.text() };
      const result = await firstValueFrom(
        this.labsService.importFile(labId, text),
      );
      this.state.set({ status: 'done', result, fileName: name });
    } catch (error) {
      this.state.set({ status: 'error', message: errorMessage(error) });
    }
  }
}

function errorMessage(error: unknown): string {
  // The API explains why it couldn't read a file. A 401 is handled by the
  // auth interceptor.
  const reason: unknown =
    error instanceof HttpErrorResponse && error.status === 400
      ? error.error?.message
      : undefined;
  return typeof reason === 'string'
    ? `The file could not be imported: ${reason}.`
    : 'Could not import the file. Please try again.';
}
