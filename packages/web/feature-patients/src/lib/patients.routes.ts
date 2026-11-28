import type { Route } from '@angular/router';
import { PatientDetailPage } from './patient-detail/patient-detail-page';
import { PatientListPage } from './patient-list/patient-list-page';

export const patientsRoutes: Route[] = [
  { path: '', component: PatientListPage },
  { path: ':id', component: PatientDetailPage },
];
