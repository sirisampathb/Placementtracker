# Placement Tracker

## Checkpoint 3: MongoDB setup

The Express API stores applications in MongoDB using Mongoose. Application
records use `companyName`, `role`, and `status`, with `createdAt` and
`updatedAt` timestamps.

### Configure MongoDB

1. Install and start MongoDB locally, or create a MongoDB Atlas cluster.
2. Set `MONGODB_URI` in `server/.env`. Use the example in
   `server/.env.example` for local MongoDB, or enter your Atlas connection
   string. Keep real credentials in this ignored local file only; do not
   commit it.
3. Keep `PORT=5000` in `server/.env` unless the API should use a different
   port.
4. `CLIENT_ORIGIN` defaults to `http://localhost:5173`; change it only if the
   browser frontend is hosted on another origin. The local Vite proxy uses the
   default configuration.

### Install, test, and run

From the project root, install server dependencies and run the API tests:

```powershell
npm --prefix server install
npm --prefix server test
```

Start the backend in one terminal:

```powershell
npm --prefix server start
```

In another terminal, install client dependencies if needed and run the Vite
development server:

```powershell
npm --prefix client install
npm --prefix client run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`.
Open the URL printed by Vite to use the application form. The API health check
is available at `http://localhost:5000/api/health`.

The automated API tests use an isolated temporary MongoDB instance, so they do
not require the configured local or Atlas database. Data saved to the
configured database remains available after refreshing the browser or
restarting the API.

## Checkpoint 4: manage and find applications

The applications list supports updating a record's status, deleting a record
after confirmation, searching by company and role, and filtering by status.
Use **Clear filters** to reset all three list filters. Status updates and
deletions are saved through the existing API and require a working MongoDB
connection. Status choices include Applied, Assessment, Interview, Selected,
and Rejected; existing Interviewing and Offer values remain supported.

Loading, request errors, create/update/delete success, and empty/no-match states
are shown in the existing interface. To run the checks:

```powershell
npm --prefix server test
npm --prefix client test
npm --prefix client run build
```