# styles

Styles the web app and its libraries share. Not a TypeScript library: projects reach it through their build options.

- **`global.scss`**: the global stylesheet: fonts, reset, design tokens (`var(--…)` custom properties for colours, spacing, type and more, in both themes) and element defaults. Its partials are in `global/`. The app and the `ui` Storybook list it in `styles`.
- **`_breakpoints.scss`**: the breakpoint mixins for component styles, `@use 'breakpoints' as bp;`. It emits no CSS. Projects put this folder on `stylePreprocessorOptions.includePaths`.

Projects that use it list `styles` in `implicitDependencies`, so Nx rebuilds them when it changes.
