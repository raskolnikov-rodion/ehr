# Import lab results

Route: `/labs/import` (the **Lab results** tab)

Import a file of lab results from one of two labs, each with its own format:

- **Lab A** sends CSV.
- **Lab B** sends JSON.

## How it works

1. Choose the lab.
2. Choose a file, or press **Use example file** to load the lab's sample file (in [`fixtures/labs`](../../fixtures/labs)).
3. Press **Import**. If no file has been chosen, an error asks for one.

Accepted results are added to the patients' records and appear under [Observations](patient-record.md#observations).

The summary shows how many rows were:

- **Accepted.**
- **Duplicates:** results that had already been imported, which are skipped. Importing the same file twice is safe.
- **Rejected:** rows that couldn't be used.

Rejected rows are listed with their row number and the reason, with the value at fault highlighted, for example an unknown test code, an unknown NHS number, or a value that isn't a number.

## Desktop

The two steps side by side, with the results under them. The screenshots show the Lab A example file after its first import.

| Light                                                                                 | Dark                                                                                |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Import lab results, desktop, light theme](screenshots/lab-import-desktop-light.png) | ![Import lab results, desktop, dark theme](screenshots/lab-import-desktop-dark.png) |

## Mobile

The steps stack, and Import spans the full width.

| Light                                                                               | Dark                                                                              |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Import lab results, mobile, light theme](screenshots/lab-import-mobile-light.png) | ![Import lab results, mobile, dark theme](screenshots/lab-import-mobile-dark.png) |
