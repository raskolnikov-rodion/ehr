import { RenderMode, ServerRoute } from '@angular/ssr';

// The session lives in localStorage, which the server can't see, so every page
// renders in the browser. Server-rendering would redirect signed-in users to
// /login on refresh.
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
