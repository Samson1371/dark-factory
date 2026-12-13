# FACTORY.md

A five-seat software factory that runs in one BAND Desktop room, organized like a small unit with one
chain of command. The human posts one job message to the Lead. The Lead gives every order and receives
every report. The Planner plans, the Builder builds, and the Reviewer and Verifier check each stage
independently. The human gets one DONE report at the end. No human-written product code, and no
steering in between.

> Lines marked **TODO** get filled in before submitting.

## Seats

| Seat     | Runtime     | Model | Owns                                                  | Never does                         |
|----------|-------------|-------|-------------------------------------------------------|------------------------------------|
| Lead     | Claude Code | TODO  | Orders, `STATUS.md`, stage tags, pushes, `AAR.md`, DONE | Writes code, tests or the plan     |
| Planner  | Claude Code | TODO  | `PLAN.md`                                             | Writes code or gives orders        |
| Builder  | Claude Code | TODO  | Product code, tests, `Dockerfile`, `RUN.md`           | Says its own work passes           |
| Reviewer | Claude Code | TODO  | `review/`, blocking / non-blocking findings           | Edits product code                 |
| Verifier | Claude Code | TODO  | `verify/`, the offline PASS/FAIL verdict              | Edits product code                 |

BAND handles:

| Seat     | Handle                        |
|----------|-------------------------------|
| Lead     | `@bradley121388/lead`         |
| Planner  | `@bradley121388/planner`      |
| Builder  | `@bradley121388/developer`    |
| Reviewer | `@bradley121388/reviewer`     |
| Verifier | `@bradley121388/verifier`     |

Each seat's full instructions are in [`mandates/`](mandates/). They're loaded as that seat's standing
prompt and **don't change between jobs**. Nothing in them names a product, endpoint, field or stack.

## How it's designed

- **One chain of command.** Only the Lead gives orders, and every seat reports only to the Lead. The
  room reads as a clean record of orders and reports, and nothing moves without the Lead.
- **Every order carries intent.** Each order opens with an `Intent:` line that says what done looks
  like, so a seat can make a sensible call without stopping to ask.
- **Nobody grades their own work.** The Builder writes code but can't pass it. The Reviewer and the
  Verifier judge it but can't change it. The Lead decides but touches no code. The Planner writes the
  plan but doesn't run it.
- **Two independent checks.** The Verifier asks "does it work?" by running it. The Reviewer asks "is it
  correct, safe and maintainable?" by reading it. They check the same commit in parallel, and a stage
  passes only when both say yes.
- **Evidence over claims.** Every verdict links an evidence file in `verify/` or `review/`. The
  Builder's report is only used to find the commit.
- **Specific failures.** Every requirement becomes a numbered AC, so a FAIL names exactly what broke
  and the fix loop stays small. After 3 fails on the same AC, the Lead orders a re-plan instead of
  looping.
- **Requirement changes are tracked.** When a later stage changes an earlier rule, the Planner marks
  the old AC superseded instead of deleting it, so the history shows why a test changed.
- **No silent seats.** The Lead keeps an open-orders table and re-sends any order that goes 20 minutes
  without a reply.
- **Offline from a clean clone, every time.** `verify/checks/offline_check.sh` clones the commit into
  an empty temp folder, builds it, runs it with `--network none` and runs its tests inside the
  container. The Builder runs it before reporting and the Verifier runs it to decide.
- **Who did what is in the git history.** Each seat commits under its own name (`Builder seat`,
  `Verifier seat` and so on), and only the Lead pushes.
- **After-action review.** The Lead ends every run with `AAR.md`: what was asked, what passed, what the
  checks caught and what it would change.

## Flow

```
Human --job--> Lead --PLAN REQUEST--> Planner --PLAN READY--> Lead
                 |
                 +--BUILD n--> Builder --READY FOR CHECK--> Lead
                 |
                 +--CHECK n--> Reviewer --REVIEW OK / CHANGES--+
                 |         \-> Verifier --VERIFY PASS / FAIL----+--> Lead
                 |
                 |   both pass on the same commit -> tag stage-n-pass, push, next BUILD
                 |   either fails                 -> FIX to Builder (failed ACs + blocking items)
                 |   same AC fails 3 times        -> REPLAN to Planner, then fresh BUILD
                 |
                 +--DONE + AAR.md--> Human   (after the last stage, or near the deadline)
```

1. Lead reads the job and orders the Planner to write `PLAN.md` (stages, numbered ACs, assumptions).
2. Lead checks the plan, creates `STATUS.md` and sends stage 1 to the Builder.
3. Builder implements it, writes a test for each AC, runs the offline check and reports a commit.
4. Lead orders the Reviewer and Verifier to check that commit. They work in parallel and each report a
   verdict with evidence.
5. Either one fails: the Lead sends one combined FIX and the loop goes back to step 3.
6. Both pass: the Lead tags `stage-<n>-pass`, pushes and sends the next stage.
7. Lead writes `AAR.md` and reports DONE to the human with an honest list of what passed and what
   didn't.

## The one human message

The run starts with this message, posted in the room. It's the only instruction the human gives
during the run.

```
@bradley121388/lead New job below. Run it through the factory per your mandate.
Report DONE to me when the last stage passes or the deadline is close.

Roster:
Lead = @bradley121388/lead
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
mandates/                   lead.md, planner.md, builder.md, reviewer.md, verifier.md  (generic)
verify/checks/              offline_check.sh  (generic clean-clone, no-network check)
practice/                   practice jobs used to drill the factory before the event
.gitattributes              forces LF line endings so scripts run in Linux containers
PLAN.md                     written by the Planner during the run
STATUS.md, AAR.md           written by the Lead during the run
RUN.md, Dockerfile, src...  written by the Builder during the run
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
- Check rounds: <count> (<count> FAIL or CHANGES -> fixed)
- Human messages during the run: 1 (the job)
- After-action review: `AAR.md`
- Room export: `room-export/<file>`
- Demo video: <link>

## What went wrong / what I'd change

**TODO**: a few honest lines on where the seats got stuck, any loops and what the factory missed.
Start from the Lead's `AAR.md`.

## Submission checklist

- [ ] Public repo with `mandates/`, `FACTORY.md`, `AAR.md` and the room export
- [ ] Mandates unchanged since kickoff (generic)
- [ ] Stage tags are on GitHub (`git ls-remote --tags origin`)
- [ ] Final commit passes `offline_check.sh` from a fresh clone
- [ ] Demo video under 5 minutes, with the room recording in it
- [ ] Run log and "what went wrong" filled in
