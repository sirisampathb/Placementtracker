# Placement Tracker

Placement Tracker is a React dashboard and Express API for recording and
managing job applications. It stores records in MongoDB, displays live
application summaries, and supports searching, filtering, status changes, and
confirmed deletion.

## Problem and objectives

Job seekers often track opportunities across notes and spreadsheets. This
project keeps company, role, and application status records in one searchable
place, with persistent storage and a quick overview of application progress.

## Features

- Add applications with required company name, role, and status.
- Show data-backed summary cards for total applications, Applied, Interviews,
  and Selected.
- List records with distinct status badges and in-place status updates.
- Search by company or role and filter by status; clear all active filters.
- Delete a record only after browser confirmation.
- Show loading, validation, request error, success, empty, and no-match states.
- Persist application records in MongoDB across browser refreshes and server
  restarts.
- Use a responsive dashboard/list layout for desktop and mobile widths.

## Technology stack

- React 18 and React DOM
- Vite 6
- Express 5
- Mongoose 8 and MongoDB
- Node.js built-in test runner
- `mongodb-memory-server` for isolated API integration tests

## Architecture

The Vite React client mounts through `client/index.html` and
`client/src/main.jsx`. `client/src/App.jsx` loads records from the API, renders
the dashboard and form, and performs CRUD actions. `applicationHelpers.js`
contains company validation and client-side filtering. During local
development Vite proxies `/api` requests to the Express server.

The Express application in `server/server.js` configures JSON parsing, CORS,
health reporting, routes, and centralized error handling. Controllers validate
requests and use the Mongoose `Application` model for persistence. The API
integration test starts an isolated temporary MongoDB instance.

## Project structure

```text
.
├── .gitignore
├── readme.md
├── docs
│   ├── assessment-evidence.md
│   └── screenshots
│       └── README.md
├── client
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src
│       ├── App.css
│       ├── App.jsx
│       ├── applicationHelpers.js
│       ├── applicationHelpers.test.js
│       └── main.jsx
└── server
    ├── .env.example
    ├── .gitignore
    ├── config/database.js
    ├── controllers/applicationController.js
    ├── middleware
    ├── models/Application.js
    ├── package.json
    ├── routes/applicationRoutes.js
    ├── server.js
    ├── test/application.test.js
    └── utils/validation.js
```

Dependency folders, build output, and local environment files are excluded
from source control.

## MongoDB database design

The Mongoose `Application` document contains:

| Field | Type | Details |
| --- | --- | --- |
| `companyName` | String | Required, trimmed |
| `role` | String | Optional; defaults to an empty string and is trimmed |
| `status` | String | Required; constrained to the supported statuses |
| `createdAt` | Date | Added by Mongoose timestamps |
| `updatedAt` | Date | Added by Mongoose timestamps |

JSON responses expose `id` and omit MongoDB's internal `_id` and `__v`.
Records are returned newest first.

## API

Base path: `/api`

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/health` | Report API and MongoDB connection state | `200` when connected; `503` otherwise |
| `GET` | `/applications` | List all applications, newest first | `200` with an array |
| `POST` | `/applications` | Create an application | `201` with the created record |
| `GET` | `/applications/:id` | Read one record | `200` with the record |
| `PUT` | `/applications/:id` | Validate and update a record | `200` with the updated record |
| `DELETE` | `/applications/:id` | Delete a record | `204` with no body |

Create/update JSON shape:

```json
{
  "companyName": "Example Company",
  "role": "Software Developer Intern",
  "status": "Applied"
}
```

Supported statuses are `Applied`, `Assessment`, `Interview`, `Selected`,
`Rejected`, `Interviewing`, and `Offer`. Invalid company names, statuses, IDs,
or request bodies return an error response. Missing records return `404`.

## Prerequisites

- Node.js and npm
- MongoDB locally or a MongoDB Atlas cluster for running the application

The automated server test uses `mongodb-memory-server` and does not require
the configured database.

## Installation

From the project root:

```sh
npm --prefix server install
npm --prefix client install
```

## Environment configuration

Create `server/.env` from `server/.env.example` and set a private MongoDB URI:

```dotenv
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/placementtracker
```

The example values are placeholders. Keep real credentials only in the local
ignored `.env` file and rotate credentials if they were ever exposed. The
backend defaults `CLIENT_ORIGIN` to `http://localhost:5173` and `PORT` to
`5000`.

## Run locally

Start the backend in one terminal:

```sh
npm --prefix server start
```

Start the Vite frontend in another terminal:

```sh
npm --prefix client run dev
```

Open the URL Vite prints (normally `http://localhost:5173`). The Vite proxy
forwards `/api` requests to `http://localhost:5000`. Check backend readiness
at `http://localhost:5000/api/health`.

## Testing and build

Run the server integration tests, frontend helper tests, and production build
from the project root:

```sh
npm --prefix server test
npm --prefix client test
npm --prefix client run build
```

The API integration test covers MongoDB connection, health response,
validation, create/list/read/update/delete, status persistence across listener
restart, malformed JSON, and not-found handling. Frontend tests cover required
company-name validation and case-insensitive company/role search and status
filter logic.

Actual results from the current recovery run are recorded in
[`docs/assessment-evidence.md`](docs/assessment-evidence.md) after verification.

## Screenshots

No screenshots are claimed as captured. The requested evidence checklist and
capture guidance are in [`docs/screenshots/README.md`](docs/screenshots/README.md).

## Limitations

- The API does not include authentication or per-user authorization. Do not
  expose it to untrusted networks without adding access control.
- The list endpoint returns every application; pagination and rate limiting
  are not implemented.
- No browser automation is configured, so responsive appearance and browser
  confirmation interactions still need manual screenshot/e2e evidence.
- The local development proxy targets `http://localhost:5000`; deployment
  hosting configuration is outside this project setup.

## Future improvements

1. Add authentication and ownership-aware authorization before public
   deployment.
2. Add pagination and server-side filtering for larger data sets.
3. Add browser-level tests for form interactions, confirmation, and responsive
   layout.
4. Capture genuine screenshots with sanitized application data.
5. Add deployment configuration and operational monitoring.

## GitHub publication

Publishing and repository visibility changes require the owner's approval.
Before publishing, verify that credentials are not present in the current
files or Git history, review the target branch and repository visibility, and
rotate any credential that may have been exposed.
