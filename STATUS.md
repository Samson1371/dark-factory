# STATUS.md

Owner: Planner. Updated after every verdict.

Current stage: 2 (READY FOR CHECK at d82586d, 17:51 UTC; awaiting Reviewer and Verifier)

## Acceptance criteria

| AC     | Stage | State | Commit  | Evidence |
|--------|-------|-------|---------|----------|
| AC-1.1 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-1.2 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-1.3 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-1.4 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-2.1 | 2     | todo  |         |          |
| AC-2.2 | 2     | todo  |         |          |
| AC-2.3 | 2     | todo  |         |          |

## Stages

| Stage | State    | Pass commit | Tag          |
|-------|----------|-------------|--------------|
| 1     | pass     | 3278d68     | stage-1-pass |
| 2     | checking |             |              |

## Verification attempts

| Stage | Attempt | Commit  | Verifier | Reviewer |
|-------|---------|---------|----------|----------|
| 1     | 1       | 3278d68 | VERIFY PASS (verify/VERIFY-1-1.md) | REVIEW OK (review/REVIEW-1-1.md) |
| 2     | 1       | d82586d | pending | pending |

## Open requests

| Who | What | Commit | Sent (UTC) | Chased |
|-----|------|--------|------------|--------|
| Reviewer | REVIEW stage 2 attempt 1 | d82586d | 2026-12-11 17:51 | no |
| Verifier | VERIFY stage 2 attempt 1 | d82586d | 2026-12-11 17:51 | no |

## Non-blocking review notes

From review/REVIEW-1-1.md (stage 1, 3278d68). Optional cleanup, never a gate. Folded into BUILD stage 2.

- N1 src/app.js:47 oversized body is drained to the end before 413; a streaming client holds the socket until Node's 300 s requestTimeout
- N2 test/todos.test.js:71 port line matched on one raw stdout chunk with no test timeout; a split line hangs instead of failing
- N3 src/app.js:102 Number() on very long id strings loses precision above 2^53
- N4 Dockerfile:2 base image pinned by tag, not digest
