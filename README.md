# EHR

EHR demo project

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
