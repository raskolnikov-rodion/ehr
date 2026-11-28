import type { Route } from '@angular/router';
import { LabImportPage } from './lab-import/lab-import-page';

export const labsRoutes: Route[] = [
  { path: 'import', component: LabImportPage },
];
