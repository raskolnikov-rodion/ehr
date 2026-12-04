# @org/ui

The EHR redesign's shared components. Features use these rather than copying looks into their own stylesheets.

## Conventions

- **Native elements stay native.** Where an element carries semantics or behaviour (buttons, inputs, tables, `<details>`, regions, list items), the component is an attribute on it, such as `<button ehrButton>` or `<section ehrPanel>`. Roles, names, text and test selectors stay as they are.
- **Tokens only.** Styles use the `var(--…)` tokens from [`styles`](../styles). Variants are `data-*` attributes, and classes are prefixed `ehr-`.
- **Mobile first.** One DOM: CSS switches layouts at `(width >= 768px)`.
- **Directive styles.** A directive can't own styles, so each styled directive loads a hidden `ViewEncapsulation.None` styles component once through `StyleLoader`, as the Angular CDK does. Each stylesheet stays under the 4 kB component budget.

## Catalogue

| Need                   | Use                                                                                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Theme                  | `ThemeService`: `theme()` signal, `toggle()`, `set()`                                                                                                                 |
| Page header            | `inject(PageHeader).show({ title, parents, mobileTitle, back })` from a page's constructor, or a function of its signals                                              |
| Icon                   | `<ehr-icon name="search" [size]="16" />`, or with `label` when it isn't decorative                                                                                    |
| Button                 | `<button ehrButton="primary\|secondary\|tertiary" size="sm">`. Busy: `aria-disabled="true"`. Disabled: `disabled`                                                     |
| Icon button            | `<button ehrIconButton label="…" tone="chrome">`                                                                                                                      |
| Tooltip                | `<button … ehrTooltip="Same text as the aria-label">`                                                                                                                 |
| Chip, Demo pill, count | `<ehr-chip tone="blue" size="sm">`, `<ehr-demo-pill>`, `<ehr-count>` (`aria-hidden`)                                                                                  |
| Avatar                 | `<ehr-avatar initials="NH" [size]="72" tone="teal\|chrome" />` (`aria-hidden`); `userInitials(name)`                                                                  |
| Panel                  | `<section ehrPanel>`, or `flush` for no padding; `ehrSectionHeading` with `.ehr-section-meta`                                                                         |
| Messages               | `<p role="alert" ehrMessage="error">`, `<p id="…-error" ehrFieldError>`                                                                                               |
| Fields                 | `<label ehrLabel>`, `<input ehrInput variant="soft">`, `<ehr-search-field softOnMobile>`                                                                              |
| Lab choice             | `<div ehrSegmentedControl>` holding `<label><input type="radio">…<span class="ehr-segment-hint">`                                                                     |
| Step                   | `<legend [ehrStepLabel]="1">Choose the lab</legend>`                                                                                                                  |
| File                   | `<ehr-file-field inputId="…" [fileName]="…" hint="…">` around the native file input                                                                                   |
| Table                  | `<div class="ehr-table-scroll"><table ehrTable cards>`; cell classes `ehr-num`, `ehr-date`, `ehr-unit`, `ehr-align-end`, `ehr-row-number`; row links `a.ehr-row-link` |
| Collapsible panel      | `<details ehrDisclosure>`, with `.ehr-disclosure-chevron`, `.ehr-disclosure-body` and `.ehr-disclosure-toolbar`                                                       |
| Timeline               | `<li ehrTimelineItem icon="eye">` with an `.ehr-timeline-meta` row                                                                                                    |
| Allergies              | `<section class="patient-allergies" aria-labelledby="…" ehrAllergyAlert [tone]="…">`                                                                                  |
| Import summary         | `<ehr-split-bar [segments]="…" />`                                                                                                                                    |
| Rejection reasons      | `reason \| flagged` or `splitFlagged()`; wrap plain parts in a `<span>`                                                                                               |

Each component's doc comment has a full usage example.

## Storybook

`nx storybook ui` serves it on port 4400; `nx build-storybook ui` builds it to `dist/storybook/ui`. Each component has a `*.stories.ts` next to it. The toolbar's theme switch sets `data-theme` as `ThemeService` does, so every story can be checked in both themes. Storybook loads the same global stylesheet as the app (`styles/global.scss`) for the tokens and fonts.

## Tests

`nx test ui`. Every component has an axe check in both themes. jsdom can't compute colours, and this setup doesn't load component stylesheets, so contrast and the rendered look are checked in a real browser.
