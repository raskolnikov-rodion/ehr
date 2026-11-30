# 4. Container and presentational components

- **Status:** Accepted
- **Date:** 2026-11-30

## Context

Each page was one component that loaded its data, held its state and drew everything on screen. The patient record's template was 185 lines, so its overall structure was hard to see among the details of tables and chips. Those details could only be tested through the page, with a mocked API.

`@org/ui` already holds the shared building blocks, such as panels, tables and chips. What was missing was a level between those and a whole page.

## Options considered

1. **Keep one component per page.** Nothing to change, and everything about a page is in one place. But the templates grow with every feature, and every detail needs a page-level test.
2. **Split pages into smaller components that may inject services.** Shorter templates with less passing of inputs and outputs. But any component could load data, so it's no longer clear where a page's state lives, and the parts still need mocked services to test.
3. **Move state into a store or facade for each feature.** The logic could be tested on its own, without rendering a page. But the templates would stay as they are, so they would be no more descriptive, and what they show could still only be tested a whole page at a time. The state is also local to a page, so a store would add a layer without a second user.
4. **Split containers from presentational components** (chosen). Data and state stay in a few containers, and everything else depends only on its inputs.

The pattern can be applied too strictly, by wrapping every component in a container. Here, a container exists only where there is data to load or state to share.

## Decision

**Containers get data and hold state. Presentational components draw it, and don't inject services.**

- **Containers** are the routed pages, `App`, and `MedicationOrders`. They inject services and own state, requests and form validation. Their templates outline the page.
- **Presentational components** take data through inputs and report actions through outputs. They own their markup, formatting and styles.
- **Containers can nest** when a section has its own data. `MedicationOrders` loads and places orders on its own, inside the patient record.
- **Layout wrappers and one-line messages stay in containers.** Wrapping a single `<p ehrMessage>` would add a component without hiding any detail.
- **Router links are allowed in presentational components.** They are markup; navigating from code is for containers.

`@org/ui` may know the product's visual language, so `ehrAllergyAlert` belongs there, but it depends on no other workspace library. Features translate domain types such as `Role` into its inputs.

Two lint rules enforce this:

- **In feature libraries and the shell**, files that aren't containers can't import `inject`, import values from `@org/data`, or use constructor injection. ESLint can't tell a component's role, so containers are recognised by name: `*-page.ts`, plus any listed in the project's ESLint config. A new container outside that pattern has to be listed, where a reviewer will see it.
- **Nx module boundaries** let `type:ui` libraries depend only on `type:ui` libraries.

## Consequences

A container's template, at most 28 lines when this was adopted, shows what is on the page. Each presentational component has its own unit tests and accessibility check, with no mocked API. Page tests still cover how the parts work together, so some cases are tested twice.

There are 19 more components, and data and actions pass through inputs and outputs. A presentational component that needs `inject` for something that isn't a service, such as `ElementRef`, has to disable the rule and say why.

Each new component adds a host element, which is inline unless its stylesheet says otherwise. CSS that depends on a direct child can break: a table that runs to its panel's edges must put `ehr-table-scroll` on its host, as `PatientTable` does.

Some of this is left to review, because the lint rules only check what a file imports and its constructor. They don't limit how detailed a container's template is. They also miss services that arrive indirectly: a presentational component could render a container, or call a function from another library that injects a service.
