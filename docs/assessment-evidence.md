# Assessment evidence log

This document records only work items and command outputs actually observed
during CodeZero sessions. It does not substitute for screenshots or claim that
historical results were run against the current branch.

## CodeZero work items

- `6b2a14571b66acaa64d06206` — minimal React application form and blank-company
  validation; marked done in the work-item history.
- `6b3110ba9fdaa47ee655dfc2` — prior Checkpoint 4 work item; marked done in
  the work-item history.
- `6b31184b1e966c2ba1d870cf` — dashboard polish work item; marked done in the
  work-item history.
- `6b311a3d1e966c2ba1d8711c` — Checkpoint 5 preparation. Its audit task found
  that an intermediate branch did not contain backend/client files described
  by earlier checkpoint work; the recovery work item below located those
  files in a prior local commit.
- `6b311dfd18b0984e7716e194` — recovered dashboard and project source from
  local commit `a91f72d` without changing the existing frontend/backend source
  by hand.

## Verification evidence

### Historical outputs from earlier checkpoint sessions

These are historical observations from prior work sessions:

- Client build output reported Vite transforming 28 modules and completing a
  production build.
- Client test output reported 3 tests passing.
- Server test output reported 1 MongoDB-memory-server integration test passing,
  including CRUD, status update, listener restart persistence, and deletion.

The recovery run below reruns the available automated checks on the restored
source.

### Dashboard recovery verification

Ran against the recovered project source:

- `npm --prefix server test` — **PASS**, 1 test passed, 0 failed. Output
  included successful connection to the isolated MongoDB test instance and
  CRUD/status-update/persistence checks.
- `npm --prefix client test` — **PASS**, 3 tests passed, 0 failed. The tests
  cover non-whitespace company validation, case-insensitive company and role
  search, combined search, status filtering, and cleared filters.
- `npm --prefix client run build` — **PASS**, Vite 6.4.6 transformed 28
  modules and produced the production bundle in 1.26 seconds.

The dashboard summary cards are computed from the React `applications` state
filled by `GET /api/applications` and updated from successful create, status
update, and delete API responses. No mock application records were added.
No screenshots or live browser UI evidence were captured during recovery.

## Evidence still needed

Use the restored source and test results for repeatable project evidence.
Capture genuine screenshots before representing them as available. See
[`screenshots/README.md`](screenshots/README.md) for the requested captures.
