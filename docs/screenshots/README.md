# Screenshot evidence checklist

This folder is prepared for genuine screenshots. No screenshots were available
or captured as part of this work; do not infer completion from this checklist.
Capture the application running against real, sanitized records where
applicable. Never include credentials, tokens, private connection strings, or
personal data.

Requested evidence:

- [ ] `dashboard.png` — dashboard header and summary cards.
- [ ] `add-application.png` — the add form with its company, role, and status
  fields.
- [ ] `application-list.png` — actual application records in the list.
- [ ] `search-and-filtering.png` — searching by company and role and filtering
  by status.
- [ ] `status-update.png` — a persisted status change and its visible result.
- [ ] `delete-confirmation.png` — the confirmation prompt before deletion.
- [ ] `mongodb-records.png` — database records from a safe, read-only view with
  secrets and personal information redacted.

The current checkpoint-5 branch contains only the basic in-memory React form.
It does not currently implement a dashboard, search/filter controls, persisted
status updates, deletion, or MongoDB. Therefore those requested screenshots
cannot truthfully be captured from this checkout until the corresponding
application is restored or implemented.
