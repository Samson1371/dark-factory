# The real run: one stage per day, one room per stage

Each stage gets its own fresh Band room and one job message. Nothing is typed in a room after
its job message. Between stages you can wait as long as you like (usage limits reset), and the
waiting doesn't count toward delivery time because each room only counts its own work.

## Before every stage

1. Settings > Usage: the current 5-hour session should be low (ideally near 0%). If it isn't,
   wait for it to reset.
2. Close other Claude chats. Everything shares the same usage.
3. Band and Docker Desktop open. Laptop plugged in, awake and unlocked.

## One-time setup (before stage 1)

The GitHub repository `forwardops-exposure` already holds the factory files (mandates,
FACTORY.md, README.md, .gitattributes and the offline check script) as its only commit.

In regular PowerShell:

```powershell
git -C C:\Users\bradl\Documents\dark-factory pull
git -C C:\Users\bradl\band\starfield-buildathon-2026 pull
cd C:\Users\bradl\band\band-work
Rename-Item result result-attempt-1
git clone https://github.com/Samson1371/forwardops-exposure result
cd result
git config core.autocrlf false
git log --oneline
```

The last line should show exactly one commit.

Clear what the practice and first attempt left behind:

```powershell
git -C C:\Users\bradl\band\band-work\result push origin --delete stage-1-pass
git -C C:\Users\bradl\band\band-work\result tag -d stage-1-pass
docker ps -aq | ForEach-Object { docker rm -f $_ }
Get-ChildItem $env:USERPROFILE\.claude\projects -Recurse -Filter MEMORY.md -ErrorAction SilentlyContinue | Select-Object FullName
```

The first two lines remove the old stage tag from GitHub and from the fresh clone (they print
"deleted", or say it doesn't exist). The second removes leftover containers from earlier runs. If the third lists any
files, rename each one to `MEMORY.md.off`: memory from practice runs counts as hidden human
input.

Move everything the first attempt left in the workspace out of it, so no seat can find old
work (some of it is stage 2 code):

```powershell
$arc = "$env:USERPROFILE\attempt-1-archive"
New-Item -ItemType Directory -Force $arc | Out-Null
cd C:\Users\bradl\band\band-work
Move-Item result-attempt-1, checks, dev-scratch, lead-scratch, verifier-scratch, devtools, toy-result, scratch_*.py $arc
New-Item -ItemType Directory checks | Out-Null
Get-ChildItem C:\Users\bradl\band\band-work
```

The last line should list only `checks` and `result`.

In Band, restart all four seats and check each one's **Skills** tab is empty. Band gives every
seat a separate conversation per room, so a brand-new room starts each seat with no memory of
earlier rooms. That's why every stage of this run uses a new room name (`run2-stage-N`), never
one used before.

## Each stage

1. Band > Rooms > **+ New**, named `run2-stage-N` (N = the stage number). Never reuse an
   older room or room name.
2. Add Lead, Developer, Reviewer, Verifier. Nobody else.
3. Paste that stage's message below into the room's Chat and send it.
4. Hands off until the Lead posts DONE.
5. After DONE: in the room, Download > **Download full session**, and save it unchanged as
   `C:\Users\bradl\band\band-work\result\room-N.json`. Read it for anything private,
   then in PowerShell:

```powershell
cd C:\Users\bradl\band\band-work\result
git pull
git add room-N.json
git commit -m "Room log for stage N"
git push
```

(Replace N with the stage number.)

## Stage 1 job message

```
@bradley121388/lead New job: stage 1 of 4 only. Run it through the factory per your mandate. Report DONE when stage 1 passes or the run has to stop.

Roster:
Lead = @bradley121388/lead
Developer = @bradley121388/developer
Reviewer = @bradley121388/reviewer
Verifier = @bradley121388/verifier

Workspace root: C:\Users\bradl\band
Kickoff package: C:\Users\bradl\band\starfield-buildathon-2026
Track: exposure
Result repository: C:\Users\bradl\band\band-work\result   (commit here; the Lead pushes to origin, branch main, and pushes the stage tag)
This job builds stage-1/ only: a complete service with its own Dockerfile, RUN.md and source.

Material for this stage (open only these; nothing from a later stage):
  Spec: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\spec\stage-1.md
  Simulator and quarter generator for this stage: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\test\world_1.py, plus test\held.py (turns a loss into a score)
  Do not read the shipped test suites under test\stage_*; run them only through the commands below.

How to check stage 1 (one check at a time on this machine; use a new --out folder name every run, e.g. ex-s1-01, ex-s1-02):
  fast:  wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 1 --out /mnt/c/Users/bradl/band/band-work/checks/<new-name>"
  final: the same command with --mode isolated added
stage-1/ counts when the check prints "claimed stage: 1 on the shipped checks". Aim for 100% of its suites: every failed check lowers the score. The check also runs the next stage's suite, which is expected to fail: read only the claimed-stage line from it, never its test names or logs.
Repository check (layout, seat files, credential scan): wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness check /mnt/c/Users/bradl/band/band-work/result --track exposure"
  (room-N.json and usage.json are added by the human after the run; ignore findings about them)

Measured objective: besides the checks, the service is scored on how much less it loses over simulated quarters than the spec's starting policy, where breaking any rule, a wrong report or a reply over the time limit makes a quarter worth nothing. To estimate it, run a build of the starting policy on port 8081 and the service on port 8080, then from the folder holding world_1.py run (inside WSL, with ~/harness-venv/bin/python):
  import held, world_1 as world
  def loss(url):
      played = world.World(world.make_quarter(SEED), world.Http(url), 1)
      result = played.play(); world.audit(played); return result.loss
  start = loss("http://127.0.0.1:8081"); mine = loss("http://127.0.0.1:8080")
  print(start, mine, held.quarter_score(mine, start))
Use several seeds. A WorldError names the rule broken, the late request or the differing record.

Build this stage from its own spec. Keep every seat busy within this stage.
```

## Stage 2 job message

```
@bradley121388/lead New job: stage 2 of 4 only. Run it through the factory per your mandate. Report DONE when stage 2 passes or the run has to stop.

Roster:
Lead = @bradley121388/lead
Developer = @bradley121388/developer
Reviewer = @bradley121388/reviewer
Verifier = @bradley121388/verifier

Workspace root: C:\Users\bradl\band
Kickoff package: C:\Users\bradl\band\starfield-buildathon-2026
Track: exposure
Result repository: C:\Users\bradl\band\band-work\result   (commit here; the Lead pushes to origin, branch main, and pushes the stage tag)
This job builds stage-2/ only: a complete service with its own Dockerfile, RUN.md and source.
Stage 1 is complete and frozen (tag stage-1-pass). Start stage-2/ as a copy of stage-1/ (no nested .git) and extend it. Do not change any earlier stage folder.

Material for this stage (open only these; nothing from a later stage):
  Spec: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\spec\stage-2.md
  Simulator and quarter generator for this stage: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\test\world_2.py, plus test\held.py (turns a loss into a score)
  Do not read the shipped test suites under test\stage_*; run them only through the commands below.

How to check stage 2 (one check at a time on this machine; use a new --out folder name every run, e.g. ex-s2-01, ex-s2-02):
  fast:  wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 2 --out /mnt/c/Users/bradl/band/band-work/checks/<new-name>"
  final: the same command with --mode isolated added
stage-2/ counts when the check prints "claimed stage: 2 on the shipped checks". Aim for 100% of its suites: every failed check lowers the score. The check also runs the next stage's suite, which is expected to fail: read only the claimed-stage line from it, never its test names or logs.
Repository check (layout, seat files, credential scan): wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness check /mnt/c/Users/bradl/band/band-work/result --track exposure"
  (room-N.json and usage.json are added by the human after the run; ignore findings about them)

Measured objective: besides the checks, the service is scored on how much less it loses over simulated quarters than the spec's starting policy, where breaking any rule, a wrong report or a reply over the time limit makes a quarter worth nothing. To estimate it, run a build of the starting policy on port 8081 and the service on port 8080, then from the folder holding world_2.py run (inside WSL, with ~/harness-venv/bin/python):
  import held, world_2 as world
  def loss(url):
      played = world.World(world.make_quarter(SEED), world.Http(url), 2)
      result = played.play(); world.audit(played); return result.loss
  start = loss("http://127.0.0.1:8081"); mine = loss("http://127.0.0.1:8080")
  print(start, mine, held.quarter_score(mine, start))
Use several seeds. A WorldError names the rule broken, the late request or the differing record.

Build this stage from its own spec. Keep every seat busy within this stage.
```

## Stage 3 job message

```
@bradley121388/lead New job: stage 3 of 4 only. Run it through the factory per your mandate. Report DONE when stage 3 passes or the run has to stop.

Roster:
Lead = @bradley121388/lead
Developer = @bradley121388/developer
Reviewer = @bradley121388/reviewer
Verifier = @bradley121388/verifier

Workspace root: C:\Users\bradl\band
Kickoff package: C:\Users\bradl\band\starfield-buildathon-2026
Track: exposure
Result repository: C:\Users\bradl\band\band-work\result   (commit here; the Lead pushes to origin, branch main, and pushes the stage tag)
This job builds stage-3/ only: a complete service with its own Dockerfile, RUN.md and source.
Stages 1..2 are complete and frozen (tags stage-1-pass .. stage-2-pass). Start stage-3/ as a copy of stage-2/ (no nested .git) and extend it. Do not change any earlier stage folder.

Material for this stage (open only these; nothing from a later stage):
  Spec: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\spec\stage-3.md
  Simulator and quarter generator for this stage: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\test\world_3.py, plus test\held.py (turns a loss into a score)
  Do not read the shipped test suites under test\stage_*; run them only through the commands below.

How to check stage 3 (one check at a time on this machine; use a new --out folder name every run, e.g. ex-s3-01, ex-s3-02):
  fast:  wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 3 --out /mnt/c/Users/bradl/band/band-work/checks/<new-name>"
  final: the same command with --mode isolated added
stage-3/ counts when the check prints "claimed stage: 3 on the shipped checks". Aim for 100% of its suites: every failed check lowers the score. The check also runs the next stage's suite, which is expected to fail: read only the claimed-stage line from it, never its test names or logs.
Repository check (layout, seat files, credential scan): wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness check /mnt/c/Users/bradl/band/band-work/result --track exposure"
  (room-N.json and usage.json are added by the human after the run; ignore findings about them)

Measured objective: besides the checks, the service is scored on how much less it loses over simulated quarters than the spec's starting policy, where breaking any rule, a wrong report or a reply over the time limit makes a quarter worth nothing. To estimate it, run a build of the starting policy on port 8081 and the service on port 8080, then from the folder holding world_3.py run (inside WSL, with ~/harness-venv/bin/python):
  import held, world_3 as world
  def loss(url):
      played = world.World(world.make_quarter(SEED), world.Http(url), 3)
      result = played.play(); world.audit(played); return result.loss
  start = loss("http://127.0.0.1:8081"); mine = loss("http://127.0.0.1:8080")
  print(start, mine, held.quarter_score(mine, start))
Use several seeds and every profile in world_3.PROFILES (make_quarter takes a profile from stage 3). A WorldError names the rule broken, the late request or the differing record.

Build this stage from its own spec. Keep every seat busy within this stage.
```

## Stage 4 job message

```
@bradley121388/lead New job: stage 4 of 4 only. Run it through the factory per your mandate. Report DONE when stage 4 passes or the run has to stop.

Roster:
Lead = @bradley121388/lead
Developer = @bradley121388/developer
Reviewer = @bradley121388/reviewer
Verifier = @bradley121388/verifier

Workspace root: C:\Users\bradl\band
Kickoff package: C:\Users\bradl\band\starfield-buildathon-2026
Track: exposure
Result repository: C:\Users\bradl\band\band-work\result   (commit here; the Lead pushes to origin, branch main, and pushes the stage tag)
This job builds stage-4/ only: a complete service with its own Dockerfile, RUN.md and source.
Stages 1..3 are complete and frozen (tags stage-1-pass .. stage-3-pass). Start stage-4/ as a copy of stage-3/ (no nested .git) and extend it. Do not change any earlier stage folder.

Material for this stage (open only these; nothing from a later stage):
  Spec: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\spec\stage-4.md
  Simulator and quarter generator for this stage: C:\Users\bradl\band\starfield-buildathon-2026\challenges\exposure\test\world_4.py, plus test\held.py (turns a loss into a score)
  Do not read the shipped test suites under test\stage_*; run them only through the commands below.

How to check stage 4 (one check at a time on this machine; use a new --out folder name every run, e.g. ex-s4-01, ex-s4-02):
  fast:  wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 4 --out /mnt/c/Users/bradl/band/band-work/checks/<new-name>"
  final: the same command with --mode isolated added
stage-4/ counts when the check prints "claimed stage: 4 on the shipped checks". Aim for 100% of its suites: every failed check lowers the score.
Repository check (layout, seat files, credential scan): wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness check /mnt/c/Users/bradl/band/band-work/result --track exposure"
  (room-N.json and usage.json are added by the human after the run; ignore findings about them)

Measured objective: besides the checks, the service is scored on how much less it loses over simulated quarters than the spec's starting policy, where breaking any rule, a wrong report or a reply over the time limit makes a quarter worth nothing. To estimate it, run a build of the starting policy on port 8081 and the service on port 8080, then from the folder holding world_4.py run (inside WSL, with ~/harness-venv/bin/python):
  import held, world_4 as world
  def loss(url):
      played = world.World(world.make_quarter(SEED), world.Http(url), 4)
      result = played.play(); world.audit(played); return result.loss
  start = loss("http://127.0.0.1:8081"); mine = loss("http://127.0.0.1:8080")
  print(start, mine, held.quarter_score(mine, start))
Use several seeds and every profile in world_4.PROFILES (make_quarter takes a profile from stage 3). A WorldError names the rule broken, the late request or the differing record.

Build this stage from its own spec. Keep every seat busy within this stage.
```

## After stage 4

Ask Claude to walk you through `usage.json`, the final repository check on a fresh clone, and
the submission.
