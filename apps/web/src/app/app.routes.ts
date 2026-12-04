import { Route } from '@angular/router';
import { authGuard } from '@org/data';

export const appRoutes: Route[] = [
  {
    path: 'login',
    loadComponent: () => import('@org/feature-login').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'patients' },
      {
        path: 'patients',
        loadChildren: () =>
          import('@org/feature-patients').then((m) => m.patientsRoutes),
      },
      {
        path: 'labs',
        loadChildren: () =>
          import('@org/feature-labs').then((m) => m.labsRoutes),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
