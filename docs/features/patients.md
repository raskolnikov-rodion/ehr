# Patients

Route: `/patients`

The list of all patients (20 synthetic ones, with NHS numbers in the 999 test range), sorted by surname.

- **Search** by name or NHS number. The list updates as you type, 300ms after you stop. A screen-reader status announces the result, such as "1 patient" or "No patients match …".
- **Open a record** by clicking anywhere on a row, or by tabbing to the patient's name and pressing Enter.
- Each row shows the patient's initials, name, NHS number, date of birth and age.

Opening the list is recorded in the audit log.

## Desktop

A table with one row per patient.

| Light                                                                     | Dark                                                                    |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Patients, desktop, light theme](screenshots/patients-desktop-light.png) | ![Patients, desktop, dark theme](screenshots/patients-desktop-dark.png) |

## Mobile

The same table, shown as cards: the name over a line with the NHS number, date of birth and age.

| Light                                                                   | Dark                                                                  |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![Patients, mobile, light theme](screenshots/patients-mobile-light.png) | ![Patients, mobile, dark theme](screenshots/patients-mobile-dark.png) |
