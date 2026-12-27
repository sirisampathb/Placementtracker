# Placement Tracker

A React application form for keeping a simple, in-memory list of job
applications. This README describes the files present on the current
`code0/c-users-siris-code0-plans-placement-tracker-checkpoint-5` branch, not
features from other branches or earlier work items.

> **Current checkout limitation:** the repository currently contains only the
> React client. The Express API, MongoDB integration, search/filter dashboard,
> update/delete controls, backend tests, and dashboard styling described in
> earlier checkpoint activity are not present in this branch. The current form
> stores applications in React state only; refreshing the page clears them.

## Problem and objectives

Job seekers need a quick way to track where they have applied. The current
client demonstrates the core form flow: collect a company, role, and status;
reject a blank company name; and show submitted applications while the page
remains open.

## Features in this checkout

- Add an application with a company name, role, and status.
- Show an inline validation error when the company name is blank or whitespace.
- Show a success message and the new record after a valid submission.
- Keep records in React component state for the lifetime of the page.
- Provide status choices: Applied, Interviewing, Offer, and Rejected.

## Technology stack

- React 18
- React DOM 18
- Vite 6
- Node.js and npm

There are no Express or Mongoose dependencies in the current checkout's
manifests.

## Architecture

`client/index.html` mounts the Vite entry point in `client/src/main.jsx`.
`main.jsx` renders the `App` React component and imports its CSS. `App.jsx`
owns the form values, validation feedback, and application list in local React
state. There is no network API or database connection in this checkout.

## Project structure

```text
.
├── .gitignore
├── readme.md
└── client
    ├── index.html
    ├── package.json
    └── src
        ├── App.css
        ├── App.jsx
        └── main.jsx
```

`node_modules` and `dist` may exist locally after installation/build; they are
ignored by Git. The `server/` directory currently has no application source or
package manifest.

## Database design

No database model is present in this branch. The form currently creates
in-memory objects with `companyName`, `role`, and `status` properties. Those
objects are not persisted across refreshes or restarts. A MongoDB schema,
timestamps, and persisted IDs cannot be documented as implemented here.

## API documentation

No HTTP API is included in this branch. There are no API routes to call.

## Prerequisites

- Node.js (an active LTS release recommended)
- npm

## Installation

From the repository root:

```sh
npm --prefix client install
```

## Environment configuration

The current frontend does not read environment variables. No database
connection string is needed to run this client. Never commit credentials or
put private values in frontend variables; browser-delivered configuration is
not secret.

## Start the application

Start Vite from the repository root:

```sh
npm --prefix client run dev
```

Open the local URL printed by Vite. There is no backend startup command in the
current checkout.

## Tests and build

The client manifest currently defines `dev` and `build` scripts, but no `test`
script. The repository has no backend manifest or backend test suite on this
branch. Run the production build with:

```sh
npm --prefix client run build
```

### Results for this checkout

Results from the Checkpoint 5 run are recorded in
[`docs/assessment-evidence.md`](docs/assessment-evidence.md). Previous
checkpoint test results are historical and are distinguished there from
verification against this branch.

## Screenshots

No genuine screenshots are included yet. See
[`docs/screenshots/README.md`](docs/screenshots/README.md) for the requested
evidence checklist and capture guidance. Do not treat checklist entries as
captured evidence.

## Limitations

- Application data is lost when the page is refreshed.
- No backend, MongoDB integration, authentication, authorization, or API exists
  in this checkout.
- No search, filters, status update, delete, dashboard summary, or responsive
  dashboard feature is present in the current source.
- Automated client tests are not configured in `client/package.json`.
- No browser automation or screenshots are currently provided.

## Future improvements

1. Restore or add the Express API and MongoDB persistence with safe
   configuration and tests.
2. Add authentication and per-user authorization before exposing a deployed
   API to untrusted networks.
3. Implement dashboard summaries, search/filter controls, status updates,
   deletion, and responsive list styling.
4. Add focused React behavior tests and browser-level integration tests.
5. Capture real, sanitized screenshots of the running application.

## GitHub publication

Repository publication is intentionally not performed by this work. Confirm
that secrets are absent from both the current tree and Git history, review the
branch and remote, and decide the repository's visibility before publishing.
See the final work-item report for commands based on the verified remote.
