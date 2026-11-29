# 3. No server-side rendering

- **Status:** Accepted
- **Date:** 2026-11-29 (#10)

## Context

The project started from a template with Angular's server-side rendering (SSR) set up. It was never meant to be a server-rendered app, and every route was already set to render in the browser (`RenderMode.Client`), because the session lives in `localStorage`, which a server can't read.

The app's main content is behind sign-in, so there's nothing for search engines to index and no first visit to speed up for anonymous users.

## Options considered

1. **Keep SSR set up, unused.** Nothing to change, but the project keeps server entry points, server config and dependencies that do nothing.
2. **Remove SSR** (chosen). The app becomes a plain browser app, and the project is simpler.

## Decision

**The web app is built as a client-side app, with no server-side rendering.**

- The server entry points, server config and server routes are deleted.
- The build's `server`, `ssr` and `outputMode` options are removed. The output is static files in `dist/apps/web/browser`.
- Client hydration and `withFetch`, which only served SSR, are removed.
- `@angular/ssr` and `@angular/platform-server` are uninstalled. Express stays, because the API uses it.
- `AuthService` reads `localStorage` without first checking whether it's running in a browser.

## Consequences

The web app is static files that any static host can serve. There's less code and fewer dependencies to keep up to date.

Nothing is shown until the JavaScript has loaded. That's acceptable for an app used behind sign-in.

Adding SSR back later would mean setting it up again, and guarding browser-only code such as `localStorage`.
