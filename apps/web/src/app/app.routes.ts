import { Route } from '@angular/router';
import { authGuard } from '@org/data';

/**
 * Angular's build replaces this global with `false` in optimised (production)
 * builds, so the bundler drops dev-only routes and their lazy chunks.
 */
declare const ngDevMode: unknown;

/** Pages for developers only. Not signed-in: they show no patient data. */
const devRoutes: Route[] =
  typeof ngDevMode !== 'undefined' && ngDevMode
    ? [
        {
          path: 'dev/ui',
          loadComponent: () =>
            import('./ui-gallery/ui-gallery').then((m) => m.UiGallery),
        },
      ]
    : [];

export const appRoutes: Route[] = [
  {
    path: 'login',
    loadComponent: () => import('@org/feature-login').then((m) => m.LoginPage),
  },
  ...devRoutes,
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
