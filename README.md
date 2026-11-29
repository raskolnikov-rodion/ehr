# EHR

EHR demo project

## Features

Every screen works at desktop and mobile widths, in light and dark themes. The theme follows your device until you switch it with the button at the bottom of the desktop side rail; your choice is saved in the browser.

- [Sign in](docs/features/sign-in.md): choose a demo doctor or nurse.
- [Patients](docs/features/patients.md): search the patient list by name or NHS number.
- [Patient record](docs/features/patient-record.md): profile, allergies, observations, medication orders (doctors can place them, safely retried) and access history.
- [Import lab results](docs/features/lab-import.md): import a Lab A CSV or Lab B JSON file and see what was accepted, skipped or rejected.

## Decisions

### Who can read the audit log

Every read of patient data is recorded in an append-only audit log, and a
patient's access history is shown on their page. **Both doctors and nurses can
read it.** They are the people caring for the patient, and seeing who else has
opened a record is how they notice access that doesn't look right. Being open
about access also discourages snooping.

The API only returns one patient's history at a time (`GET /api/audit` needs a
`patientId`), so there is no way to read the whole log from the app. A real
system would limit this further: clinicians would see the history of patients
they are caring for, and the full log would be for information governance and
privacy staff.
