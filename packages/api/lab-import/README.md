# lab-import

Imports lab results from two fake labs, each with its own file format, codes
and units, into the standard `Observation` format. One adapter per lab turns
the lab's file into results with LOINC codes and one unit per test (the
mapping is in `LAB_TESTS`), rejecting rows that can't be used, with a reason.
`labsRouter` serves `POST /api/labs/:labId/import`, which skips results that
were already imported.

## Running unit tests

Run `nx test lab-import` to execute the unit tests via [Vitest](https://vitest.dev/).
