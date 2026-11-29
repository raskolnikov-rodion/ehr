import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { LabsService } from '@org/data';
import { PageHeader } from '@org/ui';
import type { LabId, LabImportResult } from '@org/models';
import { firstValueFrom } from 'rxjs';

interface LabOption {
  id: LabId;
  name: string;
  format: string;
  /** For the file picker. */
  accept: string;
}

/** The file to import: one the user chose, or the lab's example file. */
type Source = { kind: 'file'; file: File } | { kind: 'example' };

type ImportState =
  | { status: 'idle' }
  | { status: 'importing' }
  | { status: 'error'; message: string }
  | { status: 'done'; result: LabImportResult; fileName: string };

@Component({
  selector: 'lib-lab-import-page',
  templateUrl: './lab-import-page.html',
  styleUrl: './lab-import-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabImportPage {
  private readonly labs = inject(LabsService);

  constructor() {
    inject(PageHeader).show({
      title: 'Import lab results',
      mobileTitle: 'Lab results',
    });
  }
  private readonly fileInput =
    viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly labOptions: readonly LabOption[] = [
    { id: 'lab-a', name: 'Lab A', format: 'CSV', accept: '.csv,text/csv' },
    {
      id: 'lab-b',
      name: 'Lab B',
      format: 'JSON',
      accept: '.json,application/json',
    },
  ];

  protected readonly labId = signal<LabId>('lab-a');
  protected readonly lab = computed(
    () =>
      this.labOptions.find((lab) => lab.id === this.labId()) ??
      this.labOptions[0],
  );
  protected readonly source = signal<Source | undefined>(undefined);
  /** Set when Import is pressed with no file chosen. */
  protected readonly missingFile = signal(false);
  protected readonly state = signal<ImportState>({ status: 'idle' });

  protected chooseLab(labId: LabId): void {
    this.labId.set(labId);
  }

  protected fileChosen(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.source.set(file ? { kind: 'file', file } : undefined);
    this.missingFile.set(false);
  }

  protected useExample(): void {
    // Clear the picker, so it doesn't still show a file that won't be sent.
    this.fileInput().nativeElement.value = '';
    this.source.set({ kind: 'example' });
    this.missingFile.set(false);
  }

  protected async importResults(event: Event): Promise<void> {
    event.preventDefault();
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
          ? await firstValueFrom(this.labs.exampleFile(labId))
          : { name: source.file.name, text: await source.file.text() };
      const result = await firstValueFrom(this.labs.importFile(labId, text));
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
