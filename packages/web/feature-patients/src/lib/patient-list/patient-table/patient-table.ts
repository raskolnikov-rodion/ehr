import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Patient } from '@org/models';
import { Avatar, Icon, Table } from '@org/ui';
import { ageOn, formatNhsNumber, patientInitials } from '../../patient-display';

/** The patients, each row a link to their record. Card rows on mobile. */
@Component({
  selector: 'lib-patient-table',
  imports: [Avatar, DatePipe, Icon, RouterLink, Table],
  templateUrl: './patient-table.html',
  styleUrl: './patient-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ehr-table-scroll' },
})
export class PatientTable {
  readonly patients = input.required<readonly Patient[]>();
  /** The date to show ages on. */
  readonly today = input.required<Date>();
  /** The `id` of the heading that names the table. */
  readonly labelledBy = input.required<string>();

  protected readonly rows = computed(() =>
    this.patients().map((patient) => ({
      id: patient.id,
      familyName: patient.familyName,
      givenName: patient.givenName,
      initials: patientInitials(patient),
      nhsNumber: formatNhsNumber(patient.nhsNumber),
      dateOfBirth: patient.dateOfBirth,
      age: ageOn(patient.dateOfBirth, this.today()),
    })),
  );
}
