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
      {
        path: '',
        // Placeholder until the patient list arrives in Task 3.
        loadComponent: () =>
          import('@org/feature-patients').then((m) => m.FeaturePatients),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
