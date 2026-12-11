# PLAN.md

Owner: Planner. Job received 2026-12-11. Deadline: none given.

## Job (verbatim)

> Build a small to-do list web service.
> Stage 1: an HTTP JSON API to add a to-do, list all to-dos, and delete one by id. Data can be kept in memory.
> Stage 2: mark a to-do as done, and filter the list by done or not done.
> It must run in a Docker container with no network access.

No tests or harness ship with the job, so every AC is checked by the Verifier's own commands plus the
Builder's tests. Stages are gated in order; stage 2 does not start until stage 1 passes.

In every AC, "inside the container" means the command runs through
`docker exec <container> sh -c "<command>"` against the container that
`verify/checks/offline_check.sh <sha> --keep` starts with `--network none`.
`$BASE` is `http://localhost:8080` (see A3).

## Stage 1 - add, list, delete; runs offline in Docker

- **AC-1.1 Add a to-do.** `POST $BASE/todos` with body `{"title":"buy milk"}` and header
  `Content-Type: application/json` returns status `201`, a `Content-Type` of `application/json`, and a
  JSON object with an `id` field and `"title": "buy milk"`.
  *(job: "add a to-do")*
- **AC-1.2 List all to-dos.** After adding two to-dos with different titles, `GET $BASE/todos` returns
  status `200`, a `Content-Type` of `application/json`, and a JSON array that contains both to-dos, each
  with the same `id` and `title` the add call returned.
  *(job: "list all to-dos")*
- **AC-1.3 Delete one by id.** For a to-do that exists, `DELETE $BASE/todos/<id>` returns a 2xx status
  (`200` or `204`). A following `GET $BASE/todos` no longer contains that id and still contains the
  other to-dos.
  *(job: "delete one by id")*
- **AC-1.4 Runs in Docker with no network.** `bash verify/checks/offline_check.sh <sha>` exits `0`:
  the image builds from a clean clone, the container starts with `--network none`, the `READY:`
  command from `RUN.md` succeeds and the `TEST:` command from `RUN.md` exits `0`.
  *(job: "It must run in a Docker container with no network access")*

## Stage 2 - mark done, filter by done / not done

Regression: every AC from stage 1 must still pass on the stage 2 commit.

- **AC-2.1 Mark a to-do as done.** A newly added to-do has `"done": false` in the add response and in
  `GET $BASE/todos`. `PATCH $BASE/todos/<id>` with body `{"done": true}` returns status `200` and the
  to-do with `"done": true`. A following `GET $BASE/todos` shows that to-do with `"done": true` and
  every other to-do unchanged.
  *(job: "mark a to-do as done")*
- **AC-2.2 Filter by done.** With at least one done and one not-done to-do present,
  `GET $BASE/todos?done=true` returns status `200` and a JSON array holding every done to-do and no
  not-done to-do.
  *(job: "filter the list by done")*
- **AC-2.3 Filter by not done.** With the same data, `GET $BASE/todos?done=false` returns status `200`
  and a JSON array holding every not-done to-do and no done to-do.
  *(job: "filter the list by ... not done")*

## Test mapping

The job ships no tests. The Builder writes at least one automated test per AC, run by the `TEST:` line
in `RUN.md`; AC-1.4 is the offline check itself.

## Assumptions

- **A1 Routes.** The job names operations, not URLs. Most literal REST reading: the collection is
  `/todos`, one item is `/todos/<id>`. Add = `POST /todos`, list = `GET /todos`, delete =
  `DELETE /todos/<id>`, mark done = `PATCH /todos/<id>` with `{"done": true}`, filter = query
  parameter `?done=true|false` on `GET /todos`.
- **A2 Fields.** A to-do has `id`, `title` and (from stage 2) `done`. The id type (number or string)
  is the Builder's choice, as long as the value returned by add works in the `/todos/<id>` path.
- **A3 Port.** The service listens on port `8080` inside the container by default; an environment
  variable may override it. All ACs are checked from inside the container (port mapping does not work
  with `--network none`).
- **A4 Storage.** In memory, as the job allows. Data is lost on restart; that is not a defect.
- **A5 Error cases.** The job states no error behavior, so none is gated as an AC. The Builder's
  standing quality bar still applies (bad input must not crash the service and must get a clear 4xx),
  and the Reviewer judges that under its normal checklist.
- **A6 Undo.** The job only asks to mark a to-do as done. Setting `done` back to `false` is allowed but
  not required or gated.
- **A7 Stack.** Language, framework and base image are the Builder's choice within its mandate.

## Plan changes

none
