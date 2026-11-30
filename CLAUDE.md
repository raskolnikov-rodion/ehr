<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

## Ways of Working

- NEVER delete tests or modify the expectations of existing tests without asking first.

- When committing, don't bundle all changes in a single commit. Create small, self-contained ones, in dependency order. If possible, group changes by layer.

- Always run the lint, stylelint, test typecheck and build before committing.

## Frontend Architecture

Features in `packages/web/feature-*` and the app shell split components into containers and presentational components:

- **Container components** (routed pages, `App`, and sections with their own data, such as `MedicationOrders`) inject services and own state, manage requests and form validation. Their templates are a high-level outline of the page: presentational components, layout wrappers and one-line status or error messages. Put any other markup in a presentational component.
- **Presentational components** don't inject services. They take data through inputs, report user actions through outputs, and own their markup, formatting and styles. Each lives in its own folder inside its container's folder (shell ones are in `shell/`).

ESLint enforces this. A container that isn't a `*-page.ts` must be listed in its project's ESLint config. See [ADR 4](docs/ADR/0004-container-and-presentational-components.md) for the reasoning.
