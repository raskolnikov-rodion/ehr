# EHR

EHR demo project.

## Features

Every screen works at desktop and mobile widths, in light and dark themes. The theme follows your device until you switch it with the button at the bottom of the desktop side rail; your choice is saved in the browser.

- [Sign in](docs/features/sign-in.md): choose a demo doctor or nurse.
- [Patients](docs/features/patients.md): search the patient list by name or NHS number.
- [Patient record](docs/features/patient-record.md): profile, allergies, observations, medication orders (doctors can place them, safely retried) and access history.
- [Import lab results](docs/features/lab-import.md): import a Lab A CSV or Lab B JSON file and see what was accepted, skipped or rejected.

## Decisions

Architecture decisions are recorded in [docs/ADR](docs/ADR):

- [1. Who can read the audit log](docs/ADR/0001-who-can-read-the-audit-log.md)
