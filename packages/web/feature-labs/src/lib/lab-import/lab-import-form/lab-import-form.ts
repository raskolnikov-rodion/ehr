import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import type { LabId } from '@org/models';
import {
  Button,
  FieldError,
  FileField,
  Icon,
  Panel,
  SegmentedControl,
  StepLabel,
} from '@org/ui';

export interface LabOption {
  id: LabId;
  name: string;
  format: string;
  /** For the file picker. */
  accept: string;
}

/** The file field's contents: a file's name and the line under it. */
export interface ChosenFile {
  name: string;
  hint: string;
}

/** The import's two steps, choosing a lab and a file, and the Import button. */
@Component({
  selector: 'lib-lab-import-form',
  imports: [
    Button,
    FieldError,
    FileField,
    Icon,
    Panel,
    SegmentedControl,
    StepLabel,
  ],
  templateUrl: './lab-import-form.html',
  styleUrl: './lab-import-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabImportForm {
  readonly labs = input.required<readonly LabOption[]>();
  /** The chosen lab. */
  readonly lab = input.required<LabOption>();
  readonly file = input<ChosenFile>();
  /** Shows that a file has to be chosen. */
  readonly missingFile = input(false);
  readonly importing = input(false);

  readonly labChosen = output<LabId>();
  /** The picked file, or `undefined` when the picker is cleared. */
  readonly fileChosen = output<File | undefined>();
  readonly exampleChosen = output<void>();
  readonly importRequested = output<void>();

  private readonly fileInput =
    viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected fileChanged(event: Event): void {
    this.fileChosen.emit((event.target as HTMLInputElement).files?.[0]);
  }

  protected useExample(): void {
    // Clear the picker, so it doesn't still show a file that won't be sent.
    this.fileInput().nativeElement.value = '';
    this.exampleChosen.emit();
  }

  protected submitted(event: Event): void {
    event.preventDefault();
    this.importRequested.emit();
  }
}
