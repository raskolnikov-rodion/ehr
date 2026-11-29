# 1. Who can read the audit log

- **Status:** Accepted
- **Date:** 2026-11-28 (#6)

## Context

Every read of patient data is recorded in an append-only audit log, and a patient's access history is shown on their page.

The demo has two roles, doctor and nurse. Only doctors can place medication orders; everything else is open to both. Users aren't assigned to wards or care teams, and there's no information-governance or admin role.

## Options considered

1. **Doctors only.** It would limit who sees colleagues' activity, but nurses care for the same patients and open the same records, so they have the same reason to notice access that doesn't look right. It would also add a second role rule.
2. **Doctors and nurses** (chosen). Everyone who can open the record can see who else has. It needs no new concepts.
3. **Only the patient's care team.** This is closest to what a real system should do, but the demo has no idea of who cares for whom. Building one (assignments, wards for staff) is a feature in its own right, out of scope for a demo.
4. **Information-governance staff only, with no history in the app.** This keeps the log away from clinicians entirely, but needs a role and screens the demo doesn't have. Clinicians would also lose the ability to spot unusual access themselves, and the deterrent of visible access would be gone.

## Decision

**Both doctors and nurses can read it.** They are the people caring for the patient, and seeing who else has opened a record is how they notice access that doesn't look right. Being open about access also discourages snooping.

## Consequences

Any signed-in user can read a patient's history. The API only returns one patient's history at a time (`GET /api/audit` needs a `patientId`), so there is no way to read the whole log from the app.

A real system would limit this further, combining options 3 and 4: clinicians would see the history of patients they are caring for, and the full log would be for information governance and privacy staff.
