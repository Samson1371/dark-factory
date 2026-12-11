# REVIEW-2-1 - stage 2, attempt 1

Verdict: **REVIEW OK**
Commit reviewed: `d82586d`
Diff range: `stage-1-pass` (`3278d68`) `..d82586d`, product files only:
`src/app.js`, `test/todos.test.js`, `Dockerfile`, `RUN.md`.
(`STATUS.md`, `review/`, `verify/` are other seats' files and were not reviewed.)

## AC coverage

| AC     | Code                                                  | Test                       | Notes |
|--------|-------------------------------------------------------|----------------------------|-------|
| AC-2.1 | `src/app.js:23` (`done: false` on add), `:119-125` (PATCH) | `test/todos.test.js:102-112` | Asserts `done:false` on add and in list, PATCH 200 with `done:true`, list shows only that to-do changed. |
| AC-2.2 | `src/app.js:88-95,106`, store filter `:28`            | `test/todos.test.js:114-117` | Deep-equals `?done=true` to exactly the done to-do. |
| AC-2.3 | same                                                  | `test/todos.test.js:119-122` | Deep-equals `?done=false` to exactly the open to-do. |
| Regression AC-1.1..1.4 | unchanged paths                       | `test/todos.test.js:41-100` | Stage 1 tests kept; only change is a 10 s timeout and line-based port read on the AC-1.4 test (tightening, not loosening). |

Every new test can fail: each asserts status and full body with `deepEqual`.

## Blocking checklist

- Behavior vs ACs / job text: matches A1 (PATCH `/todos/<id>`, `?done=true|false`) and A6
  (setting `done` back to `false` is allowed, not gated).
- Crash / data loss / hang: bad PATCH bodies, unknown ids, bad or repeated `?done=` values all get
  4xx (`src/app.js:84-95,119-126`); `tests :124-134` cover them and assert nothing changed. Id regex
  now caps at 15 digits (`:133`), closing stage 1 N3. `requestTimeout` of 30 s (`:8,140`) bounds a
  stalled upload (stage 1 N1).
- Security: no new surface; query parsed with `URLSearchParams`, no injection path.
- Runtime network calls: none.
- Tests deleted/skipped/loosened: none.
- `RUN.md`: `READY:` and `TEST:` lines unchanged and present; API table updated for PATCH and filters.
- `Dockerfile:2`: digest `sha256:69a5713e...` matches the local image's RepoDigest, so the offline
  build still resolves (stage 1 N4).

No blocking items.

## Non-blocking notes

- **N1** `RUN.md:31` - with `requestTimeout` set, Node can answer `408` on a stalled request; the
  error line lists only `400, 404, 405, 413`.
- **N2** `src/app.js:120-122` - PATCH validates the body before looking up the id, so an unknown id
  with a bad body gets 400 rather than 404. Either order is defensible; noted for consistency only.
