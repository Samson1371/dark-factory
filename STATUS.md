# STATUS.md

Owner: Planner. Updated after every verdict.

Current stage: 1 (READY FOR CHECK at 3278d68, 17:48 UTC; REVIEW OK received; awaiting Verifier)

## Acceptance criteria

| AC     | Stage | State | Commit | Evidence |
|--------|-------|-------|--------|----------|
| AC-1.1 | 1     | todo  |        |          |
| AC-1.2 | 1     | todo  |        |          |
| AC-1.3 | 1     | todo  |        |          |
| AC-1.4 | 1     | todo  |        |          |
| AC-2.1 | 2     | todo  |        |          |
| AC-2.2 | 2     | todo  |        |          |
| AC-2.3 | 2     | todo  |        |          |

## Stages

| Stage | State | Pass commit | Tag |
|-------|-------|-------------|-----|
| 1     | checking |          |     |
| 2     | todo  |             |     |

## Verification attempts

| Stage | Attempt | Commit | Verifier | Reviewer |
|-------|---------|--------|----------|----------|
| 1     | 1       | 3278d68 | pending | REVIEW OK (review/REVIEW-1-1.md) |

## Open requests

| Who | What | Commit | Sent (UTC) | Chased |
|-----|------|--------|------------|--------|
| Verifier | VERIFY stage 1 attempt 1 | 3278d68 | 2026-12-11 17:48 | no |

## Non-blocking review notes

From review/REVIEW-1-1.md (stage 1, 3278d68). Optional cleanup for the next BUILD, never a gate.

- N1 src/app.js:47 oversized body is drained to the end before 413; a streaming client holds the socket until Node's 300 s requestTimeout
- N2 test/todos.test.js:71 port line matched on one raw stdout chunk with no test timeout; a split line hangs instead of failing
- N3 src/app.js:102 Number() on very long id strings loses precision above 2^53
- N4 Dockerfile:2 base image pinned by tag, not digest
