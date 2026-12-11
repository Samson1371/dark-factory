# FACTORY.md

A four-seat software factory that runs in one BAND Desktop room. The human posts one job message.
The seats plan it, build it, review it and verify it, one stage at a time, and the human gets a
DONE report at the end. No human-written product code, and no steering in between.

> Lines marked **TODO** get filled in before submitting.

## Seats

| Seat     | Runtime     | Model | Owns                                         | Never does                     |
|----------|-------------|-------|----------------------------------------------|--------------------------------|
| Planner  | Claude Code | TODO  | `PLAN.md`, `STATUS.md`, stage tags, DONE     | Writes product code            |
| Builder  | Claude Code | TODO  | Product code, tests, `Dockerfile`, `RUN.md`  | Says its own work passes       |
| Reviewer | Claude Code | TODO  | `review/`, blocking / non-blocking findings  | Edits product code             |
| Verifier | Claude Code | TODO  | `verify/`, the offline PASS/FAIL verdict     | Edits product code             |

BAND handles:

| Seat     | Handle                        |
|----------|-------------------------------|
| Planner  | `@bradley121388/planner`      |
| Builder  | `@bradley121388/developer`    |
| Reviewer | `@bradley121388/reviewer`     |
| Verifier | `@bradley121388/verifier`     |

Each seat's full instructions are in [`mandates/`](mandates/). They're loaded as that seat's standing
prompt and **don't change between jobs**. Nothing in them names a product, endpoint, field or stack.

## How it's designed

- **Nobody grades their own work.** The Builder writes code but can't pass it. The Reviewer and the
  Verifier judge it but can't change it. The Planner runs the gate but touches no code.
- **Two independent checks.** The Verifier asks "does it work?" by running it. The Reviewer asks "is it
  correct, safe and maintainable?" by reading it. They check the same commit in parallel, and a stage
  passes only when both say yes.
- **Evidence over claims.** Every verdict links an evidence file in `verify/` or `review/`. The
  Builder's own report is only used to find the commit.
- **Specific failures.** Every requirement becomes a numbered AC, so a FAIL names exactly what broke
  and the fix loop stays small. After 3 fails on the same AC, the Planner re-reads the job and
  clarifies the AC instead of looping.
- **Offline from a clean clone, every time.** `verify/checks/offline_check.sh` clones the commit into
  an empty temp folder, builds it, runs it with `--network none` and runs its tests inside the
  container. The Builder runs it before handing off and the Verifier runs it to decide.
- **No stepping on each other.** All seats share one working folder, so each one commits only its own
  files by explicit path.

## Flow

```
Human ──job──▶ Planner ──BUILD n──▶ Builder ──READY FOR CHECK──┬──▶ Reviewer ──REVIEW OK / CHANGES──┐
                  ▲          ▲                                  └──▶ Verifier ──VERIFY PASS / FAIL───┤
                  │          └───────── FIX (failed ACs + blocking items) ◀──── Planner ◀────────────┘
                  │
                  └── both pass on the same commit → tag stage-n-pass, push, next stage

Planner ──DONE──▶ Human   (after the last stage, or near the deadline)
```

1. Planner reads the job and writes `PLAN.md` (stages, numbered ACs, assumptions) and `STATUS.md`.
2. Planner sends one stage to the Builder.
3. Builder implements it, writes a test for each AC, runs the offline check and hands off a commit.
4. Reviewer and Verifier check that commit in parallel and each post a verdict with evidence.
5. Either one fails → the Planner sends one combined FIX → back to step 3.
6. Both pass → the Planner tags `stage-<n>-pass`, pushes and starts the next stage.
7. Planner reports DONE to the human with an honest list of what passed and what didn't.

## The one human message

The run starts with this message, posted in the room. It's the only instruction the human gives
during the run.

```
@bradley121388/planner New job below. Run it through Builder, Reviewer and Verifier per your mandates.
Report DONE to me when the last stage passes or the deadline is close.

Roster:
Planner = @bradley121388/planner
Builder = @bradley121388/developer
Reviewer = @bradley121388/reviewer
Verifier = @bradley121388/verifier

--- JOB ---
<paste the full task text exactly as published>
```

## Repo layout

```
FACTORY.md                  this file
README.md                   short overview
mandates/                   planner.md, builder.md, reviewer.md, verifier.md  (generic)
verify/checks/              offline_check.sh  (generic clean-clone, no-network check)
.gitattributes              forces LF line endings so scripts run in Linux containers
PLAN.md, STATUS.md          written by the Planner during the run
RUN.md, Dockerfile, src…    written by the Builder during the run
review/                     Reviewer evidence, one file per review
verify/VERIFY-*.md          Verifier evidence, one file per attempt
room-export/                BAND Desktop room export, added after the run
```

## Reproduce the result

```bash
git clone <repo-url> && cd dark-factory
bash verify/checks/offline_check.sh stage-<n>-pass     # or any commit sha
```

Requires git, bash (Git Bash on Windows) and Docker.

## Run log

**TODO** after the run:

- Kickoff message posted: <date/time>
- Final commit: `<sha>`
- Stages passed: <list>
- Check rounds: <count> (<count> FAIL or CHANGES → fixed)
- Human messages during the run: 1 (the job)
- Room export: `room-export/<file>`
- Demo video: <link>

## What went wrong / what I'd change

**TODO**: a few honest lines on where the seats got stuck, any loops and what the factory missed.

## Submission checklist

- [ ] Public repo with `mandates/`, `FACTORY.md` and the room export
- [ ] Mandates unchanged since kickoff (generic)
- [ ] Final commit passes `offline_check.sh` from a fresh clone
- [ ] Demo video under 5 minutes, with the room recording in it
- [ ] Run log and "what went wrong" filled in
