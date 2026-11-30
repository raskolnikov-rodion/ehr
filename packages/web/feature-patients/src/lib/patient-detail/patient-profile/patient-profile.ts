import { DatePipe, TitleCasePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import type { Patient } from '@org/models';
import { AllergyAlert, Avatar, Chip, Panel } from '@org/ui';
import { ageOn, formatNhsNumber, patientInitials } from '../../patient-display';

/** Who the patient is, and their allergies. */
@Component({
  selector: 'lib-patient-profile',
  imports: [AllergyAlert, Avatar, Chip, DatePipe, Panel, TitleCasePipe],
  templateUrl: './patient-profile.html',
  styleUrl: './patient-profile.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatientProfile {
  readonly patient = input.required<Patient>();
  /** The date to show their age on. */
  readonly today = input.required<Date>();

  protected readonly initials = computed(() => patientInitials(this.patient()));
  protected readonly nhsNumber = computed(() =>
    formatNhsNumber(this.patient().nhsNumber),
  );
  protected readonly age = computed(() =>
    ageOn(this.patient().dateOfBirth, this.today()),
  );
}
