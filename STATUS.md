# STATUS.md

Owner: Planner. Updated after every verdict.

Current stage: done (stage 2 passed at d82586d; all 7 ACs pass)

## Acceptance criteria

| AC     | Stage | State | Commit  | Evidence |
|--------|-------|-------|---------|----------|
| AC-1.1 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-1.2 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-1.3 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-1.4 | 1     | pass  | 3278d68 | verify/VERIFY-1-1.md, review/REVIEW-1-1.md |
| AC-2.1 | 2     | pass  | d82586d | verify/VERIFY-2-1.md, review/REVIEW-2-1.md |
| AC-2.2 | 2     | pass  | d82586d | verify/VERIFY-2-1.md, review/REVIEW-2-1.md |
| AC-2.3 | 2     | pass  | d82586d | verify/VERIFY-2-1.md, review/REVIEW-2-1.md |

## Stages

| Stage | State    | Pass commit | Tag          |
|-------|----------|-------------|--------------|
| 1     | pass     | 3278d68     | stage-1-pass |
| 2     | pass     | d82586d     | stage-2-pass |

## Verification attempts

| Stage | Attempt | Commit  | Verifier | Reviewer |
|-------|---------|---------|----------|----------|
| 1     | 1       | 3278d68 | VERIFY PASS (verify/VERIFY-1-1.md) | REVIEW OK (review/REVIEW-1-1.md) |
| 2     | 1       | d82586d | VERIFY PASS (verify/VERIFY-2-1.md) | REVIEW OK (review/REVIEW-2-1.md) |

## Open requests

| Who | What | Commit | Sent (UTC) | Chased |
|-----|------|--------|------------|--------|

## Non-blocking review notes

From review/REVIEW-1-1.md (stage 1, 3278d68). Optional cleanup, never a gate. Folded into BUILD stage 2.

- N1 src/app.js:47 oversized body is drained to the end before 413; a streaming client holds the socket until Node's 300 s requestTimeout
- N2 test/todos.test.js:71 port line matched on one raw stdout chunk with no test timeout; a split line hangs instead of failing
- N3 src/app.js:102 Number() on very long id strings loses precision above 2^53
- N4 Dockerfile:2 base image pinned by tag, not digest

Stage 2 handoff (d82586d): N2-N4 done; N1 bounded (requestTimeout 30 s) rather than changed.

From review/REVIEW-2-1.md (stage 2, d82586d). Open; no later stage to fold them into, listed as known gaps.

- N1 RUN.md:31 with requestTimeout set Node can answer 408; error line lists only 400/404/405/413
- N2 src/app.js:120 PATCH validates the body before the id lookup, so unknown id + bad body gives 400 not 404 (consistency only)
