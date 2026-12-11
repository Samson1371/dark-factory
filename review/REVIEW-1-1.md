# REVIEW-1-1 - stage 1, attempt 1

Verdict: **REVIEW OK**
Commit reviewed: `3278d68`
Diff range: `f12b0d0..3278d68` (no `stage-*-pass` tag yet; base is the last factory commit before the plan)
Files: `src/app.js`, `src/main.js`, `test/todos.test.js`, `Dockerfile`, `RUN.md`
(`PLAN.md` and `STATUS.md` are Planner files, read for the ACs only.)

## AC coverage

| AC     | Code                                   | Test                          | Notes |
|--------|----------------------------------------|-------------------------------|-------|
| AC-1.1 | `src/app.js:85-88`, `send` at `:30-41` | `test/todos.test.js:40-47`    | Asserts 201, exact `application/json`, `id`, title. |
| AC-1.2 | `src/app.js:84`, store at `:16-28`     | `test/todos.test.js:49-55`    | Deep-equals the list to the two add responses, so id and title must match. |
| AC-1.3 | `src/app.js:92-96`                     | `test/todos.test.js:57-63`    | Asserts 204, only the other to-do remains, second delete 404. |
| AC-1.4 | `Dockerfile`, `RUN.md:38-39`, `src/main.js` | `test/todos.test.js:65-79` + `verify/checks/offline_check.sh` | READY and TEST lines present; offline check run by Builder exits 0. |

Every test can fail: each asserts status and body against fixed expectations.

## Blocking checklist

- Behavior vs ACs / job text: matches (routes per A1, port per A3, memory store per A4).
- Crash / data loss / hang: bad JSON, non-object bodies, bad titles, oversized bodies, unknown paths,
  ids and methods all return 4xx (`src/app.js:55-77,79-81,98-104`). Non-HttpError exceptions are
  caught and answered with 500 or skipped when the client is gone (`src/app.js:112-119`).
  Store is a `Map` keyed by number, so `__proto__` titles/keys cannot pollute anything.
- Security: no injection surface, no file access, no deserialization beyond `JSON.parse`, no secrets.
- Runtime network calls: none (only `node:http` server; tests use loopback).
- Tests deleted/skipped/loosened: none (first stage).
- `RUN.md`: has `READY:` and `TEST:` lines and run instructions.

No blocking items.

## Non-blocking notes

- **N1** `src/app.js:47-51` - an oversized body is read to the end before the 413 is sent. A client
  that keeps streaming holds the socket until Node's default `requestTimeout` (300 s). Consider
  answering 413 with `Connection: close` once the limit is crossed instead of draining.
- **N2** `test/todos.test.js:71-77` - the port is matched on a single raw stdout chunk and
  `node:test` has no default timeout; if the line ever arrives split across chunks the test hangs
  rather than fails. A per-test `timeout` would turn that into a failure.
- **N3** `src/app.js:102` - `Number()` on a very long digit string loses precision above 2^53, so an
  absurd id could alias a real one. Unreachable in practice with a counter from 1.
- **N4** `Dockerfile:2` - base image pinned by tag, not digest. Fine for offline runs from the
  local cache; a digest would make rebuilds exactly reproducible.
