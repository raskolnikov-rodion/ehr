# Patient record

Route: `/patients/:id`

Everything about one patient on a single page. Opening it is recorded in the audit log.

## Profile

The patient's name, NHS number, sex and age, then their date of birth and ward. Allergies are shown in a red box, or in a neutral box with "No known allergies".

## Observations

Every recorded observation (heart rate, blood pressure, temperature and the rest), with its value and unit. Lab results imported on the [Import lab results](lab-import.md) page show up here.

## Medication orders

The patient's medication orders: drug, dose, route, frequency, when it was ordered and by whom.

**Doctors** also get a form to place an order, with four fields: Drug, Dose, Route and Frequency. Nurses don't see the form.

Placing an order is safe to retry. Each order is sent with an idempotency key, so a double click, or a retry after a lost response, places it only once. **Simulate timeout and retry** shows this: it sends the same order twice with the same key and shows that both responses carry the same order ID, and that the order appears in the list once.

## Access history

Who has opened this record, and when, newest first: views, imported lab results and placed orders. Doctors and nurses can both read it (see [Who can read the audit log](../ADR/0001-who-can-read-the-audit-log.md)).

The panel is collapsed by default and loads only the first time you open it. **Refresh** fetches it again (see [How the access history is shown](../ADR/0002-how-the-access-history-is-shown.md)).

## Desktop

A narrow profile column on the left and the other panels on the right. The breadcrumb at the top leads back to the patient list. Access history is shown expanded.

| Light                                                                                 | Dark                                                                                |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Patient record, desktop, light theme](screenshots/patient-record-desktop-light.png) | ![Patient record, desktop, dark theme](screenshots/patient-record-desktop-dark.png) |

## Mobile

One column with the profile first. Medication orders become cards, the order form's fields stack, and a back arrow in the top bar returns to the list. Access history is shown collapsed.

| Light                                                                               | Dark                                                                              |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Patient record, mobile, light theme](screenshots/patient-record-mobile-light.png) | ![Patient record, mobile, dark theme](screenshots/patient-record-mobile-dark.png) |
