# 2. How the access history is shown

- **Status:** Accepted
- **Date:** 2026-11-29 (#6, #15)

## Context

Every view of a patient's record, every lab import and every medication order is recorded in the audit log (see [Who can read the audit log](0001-who-can-read-the-audit-log.md)). The patient record page shows that patient's part of the log as their access history.

The history is useful when something looks wrong, but most visits to a record are about caring for the patient: reading observations or placing an order. A record that is opened often builds up a long history, and the log keeps growing while the page is open. The API returns one patient's full history in one response, with no paging.

## Options considered

1. **Load it with the record and always show it.** Simplest, but every visit pays for a request and a long list that most people don't read.
2. **A collapsed panel that loads the first time it is opened, with a Refresh button** (chosen). The clinical content comes first and the history costs nothing until someone asks for it.
3. **Keep it up to date by polling or a live connection.** The list would never be stale, but it means constant requests, or a push channel the demo's API doesn't have, for a panel that is usually closed. Entries appearing on their own also move the list under a reader's eyes and are hard to announce well to screen reader users.
4. **A separate page or tab.** This keeps the record page short, but takes the history out of the place where people notice it. Seeing who else opened the record, right on the record, is the point of showing it (see ADR 1).

## Decision

**The access history is a collapsed panel at the bottom of the record that loads the first time it is opened, and again only when the user presses Refresh.**

- The panel is a `<details>` element, so it opens and closes with the keyboard and is announced as expandable without extra ARIA.
- Nothing is fetched until the panel is first opened. Closing and reopening it doesn't fetch again.
- **Refresh** fetches the history again. Presses while a request is in flight are ignored (`exhaustMap`), and the button is marked `aria-disabled` rather than `disabled` so it keeps keyboard focus.
- "Last updated at" shows when the list was fetched, so it's clear the list doesn't update on its own.
- Entries are a timeline, newest first: who (name and a doctor or nurse chip), what they did, and when, to the second. Names and roles are shown as they were when the event was recorded.
- If the history can't be loaded, an error is shown in the panel and the rest of the record stays as it was.
- Moving to another patient starts again: the history is closed and not loaded.

## Consequences

Opening a record makes one request instead of two, and the clinical panels are what people see first.

The list can be out of date while the panel is open. The timestamp and the Refresh button make that visible, and the user's own view of the record is always in it, because it is recorded before the record is returned.

All of a patient's history is fetched and drawn at once. That is fine for the demo's data; a real system would page it on the server, and might let users filter it by action or person.

Reading the access history isn't itself recorded in the audit log. A real system would probably record it, since looking up who opened a record is also access to patient data.
