# FACTORY.md

A three-seat software factory that runs in one BAND Desktop room. The human posts one job and,
at the end, accepts or rejects what comes back. Everything in between is handled by the seats.

> Lines marked **TODO** get filled in before submitting.

## Seats

| Seat     | Runtime | Model    | Owns                                    | Never does                          |
|----------|---------|----------|-----------------------------------------|-------------------------------------|
| Planner  | TODO    | TODO     | `PLAN.md`, stage gate, DONE report      | Writes code, accepts without a PASS |
| Builder  | TODO    | TODO     | Product code, `Dockerfile`, `RUN.md`    | Says its own work passes            |
| Verifier | TODO    | TODO     | `verify/`, the PASS/FAIL verdict        | Edits product code                  |

BAND handles: `@TODO/planner`, `@TODO/builder`, `@TODO/verifier`

Each seat's full instructions are in `mandates/`. They're loaded as that seat's standing prompt and
**don't change between jobs**.

## Why it's split this way

- **Nobody grades their own work.** The Builder writes code but can't pass it. The Verifier passes
  or fails it but can't change it. The Planner controls the order of work but touches neither.
- **Evidence over claims.** A stage passes only when the Verifier rebuilds from a fresh clone, runs
  the container offline and records a result for every AC. The Builder's report is only used to find
  the commit.
- **Specific failures.** Every requirement becomes a numbered AC, so a FAIL names exactly which one
  broke and the fix loop stays small.

## Flow

```
Human ──job──▶ Planner ──BUILD n──▶ Builder ──READY FOR VERIFY──▶ Verifier
                  ▲                    ▲                              │
                  │                    └──────── FIX (failed ACs) ────┤
                  │                                                   │
                  └──────────────── VERIFY PASS / FAIL ───────────────┘

Planner ──DONE──▶ Human   (after the last stage passes, or time runs out)
```

1. Planner turns the job into stages and numbered ACs in `PLAN.md`.
2. Planner sends one stage to the Builder.
3. Builder implements it, runs its own checks and hands off a commit with exact commands.
4. Verifier clones fresh, builds, runs with `--network none`, checks every AC (new and old) and posts a verdict.
5. FAIL → Planner forwards the failed ACs to the Builder. After 3 fails on the same AC, the Planner re-reads the job and clarifies the AC.
6. PASS → next stage.
7. Planner reports DONE to the human with an honest list of what passed and what didn't.

## The one human message

The run starts with this message posted in the room. It's the only instruction the human gives
during the run.

```
@<handle>/planner New job below. Run it through Builder and Verifier per your mandates.
Report DONE to me when the last stage passes or you're out of time.

--- JOB ---
<paste the full task text exactly as published>
```

## Repo layout

```
FACTORY.md           this file
mandates/            planner.md, builder.md, verifier.md (generic, unchanged per job)
PLAN.md              written by the Planner during the run
RUN.md               build / run / test commands, written by the Builder
Dockerfile           written by the Builder
src/ (or similar)    product code, written by the Builder
verify/              evidence files, one per verification attempt
room-export/         BAND Desktop room export (added after the run)
```

## Reproduce the offline check yourself

```bash
git clone <repo-url> /tmp/factory-check && cd /tmp/factory-check
git checkout <final-commit>
# build and run exactly as RUN.md says, for example:
docker build -t factory-app .
docker run -d --name factory-app --network none factory-app
docker exec factory-app <test command from RUN.md>
```

## Run log

**TODO** after the run:

- Kick-off message posted: <date/time>
- Final commit: `<sha>`
- Stages passed: <list>
- Verification attempts: <count> (<count> FAIL → fixed)
- Human messages during the run: 1 (the job)
- Room export: `room-export/<file>`
- Demo video: <link>

## What went wrong / what I'd change

**TODO**: a few honest lines on where the seats got stuck, any loops and what the factory missed.
