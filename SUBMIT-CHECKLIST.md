# Disqualification checklist

Every rule in the event's participant guide that can knock the entry out, and what covers it.
Status: **[x]** handled by the factory, **[ ]** a step you do yourself.

## Gate 1: seats and mandates

- [x] Three or more distinct seats. We run four: Lead, Developer, Reviewer, Verifier.
- [x] One mandate per seat, named after the seat as Band shows it: `lead.md`, `developer.md`,
      `reviewer.md`, `verifier.md`.
- [x] Each mandate starts with `Harness:` and `Model:` (plus `Effort:`).
- [ ] The `Model:` line matches what the seat really runs. If you switch a seat to Sonnet, change
      its line to `claude-sonnet-5-5` before the real run.
- [ ] No other seat in the submitted room. The old **Planner** seat must not be in it.

## Gate 2: seats talk to each other by @handle

- [x] Every order and report uses the seat's literal `@handle`, in both directions (Lead to
      Developer and back, at minimum).

## Gate 3: stage-1 builds and serves from a clean container

- [x] The Developer writes a `Dockerfile` and `RUN.md` in every stage folder.
- [x] The Verifier's verdict uses the event's checker in isolated mode (no network, 2 CPU, 3 GB).
- [x] The Reviewer blocks a stage folder that holds its own `.git`.
- [ ] Before submitting: clone your pushed repo somewhere new and follow `stage-1/RUN.md` by hand.

## Gate 4: generic mandates, code written to the spec

- [x] All four mandates pass the event's vocabulary scan (checked with the event's own code).
- [x] "Build to the specification, not to the tests" is a rule for every seat. The Reviewer
      blocks code that special-cases test values or reads test files.
- [x] Every requirement in the spec becomes a numbered AC, including ones no shipped test checks.
- [ ] Don't edit the mandates after the real run starts.

## Repository check (anything it reports keeps you out of the ranking)

- [x] `README.md` and `FACTORY.md` in the result repo (you copy them in before the run).
- [x] Folder names `stage-1` ... `stage-4`, each a full service carried forward.
- [x] No credential-shaped strings: the Developer never hard-codes keys or tokens, the Reviewer
      blocks them, and the Verifier runs the repository check every round.
- [ ] One room per stage: `room-1.json` ... `room-4.json`, each from Download > **Download full
      session**, saved unchanged. No `room.json` alongside them. Read each for anything private.
- [ ] `usage.json`: `python -m harness usage <workspace> --out <result repo>/usage.json`.
- [ ] Run `python -m harness check <result repo> --track exposure` on a **fresh clone**. It must
      come back clean.

## Agent Teamwork rules (break these and the run doesn't count)

- [x] The job message is the only human input. No seat asks you anything or waits on you.
- [x] Only one stage's spec is open at a time, and passed stage folders are frozen.
- [x] Every handoff pastes the complete task and spec.
- [ ] Fresh room for every stage, and a fresh result repo. Practice rooms don't get submitted.
- [ ] Nothing typed in a stage's room after its job message. Each stage dispatched once.
- [ ] Clear saved memory: rename `C:\Users\bradl\.claude\CLAUDE.md` if it exists.
- [ ] Don't type in the room until the Lead posts DONE. Not even "looks good".
- [ ] Never amend, rebase or squash the seats' commits. Never commit code into `stage-N/` yourself.
- [ ] Enough usage for the whole run (Max plan, or credits as backup).

## Submission

- [ ] Public GitHub repo URL, a presentation, and a video showing the room, a handoff between
      seats, and the result.
- [ ] `FACTORY.md` TODO sections filled in from the real run: time, cost, a bad result the
      factory caught.
- [ ] Submit before **Dec 21, 11:00 AM Central**.
