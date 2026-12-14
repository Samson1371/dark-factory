# Home setup: get the factory ready for the Exposure track

Do these in order on the laptop. Each step says where to type. Lines in grey boxes get copied and
pasted exactly. If any step prints an error, stop and send it to Claude.

Folder plan (all on the C: drive, so Band's seats can reach it):

```
C:\Users\bradl\band\starfield-buildathon-2026\   the event's kickoff package (specs + checks)
C:\Users\bradl\band\band-work\toy-result\        practice repo for the toy track
C:\Users\bradl\band\band-work\result\            the real submission repo (made later)
C:\Users\bradl\band\band-work\checks\            where check results go
```

## 1. Install WSL2 with Ubuntu (PowerShell as Administrator)

The event's checker only runs on Linux, so Windows needs WSL2.

```powershell
wsl --install -d Ubuntu-24.04
```

Restart the laptop when it asks. After the restart an Ubuntu window opens: pick a username and a
password (write them down). If you already had WSL, this just adds Ubuntu.

## 2. Connect Docker to Ubuntu (Docker Desktop)

1. Open Docker Desktop and wait until it says it's running.
2. Settings (gear icon) > Resources > WSL integration > turn on **Ubuntu-24.04** > Apply & restart.

Check it from the **Ubuntu** window:

```bash
docker run --rm hello-world
```

You should see "Hello from Docker!".

## 3. Install Python tools (Ubuntu window)

```bash
sudo apt update && sudo apt install -y python3.12-venv python3-pip git
```

## 4. Get the event package (regular PowerShell, not Administrator)

```powershell
mkdir C:\Users\bradl\band
cd C:\Users\bradl\band
git clone https://github.com/band-ai/starfield-buildathon-2026
mkdir band-work\checks
```

## 5. Install the checker (Ubuntu window)

```bash
python3.12 -m venv ~/harness-venv
~/harness-venv/bin/pip install -r /mnt/c/Users/bradl/band/starfield-buildathon-2026/harness/requirements.txt
~/harness-venv/bin/python -m playwright install --with-deps chromium
```

The last one takes a few minutes and asks for your Ubuntu password.

## 6. Test that the seats can run the checker (regular PowerShell)

The seats run on Windows, so this is exactly how they'll call it:

```powershell
wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness --help"
```

You should see the harness help text.

## 7. Make the toy practice repo (regular PowerShell)

```powershell
git -C C:\Users\bradl\Documents\dark-factory pull
cd C:\Users\bradl\band\band-work
mkdir toy-result
cd toy-result
git init -b main
git config core.autocrlf false
Copy-Item C:\Users\bradl\Documents\dark-factory\.gitattributes .
mkdir verify\checks
Copy-Item C:\Users\bradl\Documents\dark-factory\verify\checks\offline_check.sh verify\checks\
Copy-Item -Recurse C:\Users\bradl\Documents\dark-factory\mandates .
Copy-Item C:\Users\bradl\Documents\dark-factory\FACTORY.md, C:\Users\bradl\Documents\dark-factory\README.md .
git add .
git commit -m "Factory files: mandates, FACTORY.md, README.md"
```

## 8. About the new mandates

You pulled them in step 7. The factory is now four seats: Lead, Developer, Reviewer, Verifier. The Lead does the planning
itself, so `planner.md` is gone, and `builder.md` is now `developer.md` to match your Band seat.

## 9. Update the seats in Band Desktop

**Remove the Planner seat** from your rooms (you can delete it in Band, or just leave it out of
new rooms). Then, for each of the four seats, replace its Instructions with the whole file:

| Seat      | File                     |
|-----------|--------------------------|
| Lead      | `mandates\lead.md`       |
| Developer | `mandates\developer.md`  |
| Reviewer  | `mandates\reviewer.md`   |
| Verifier  | `mandates\verifier.md`   |

Also:

- Set every seat's **working folder** to `C:\Users\bradl\band` so they can reach both the
  specs and the result repo.
- Check that every seat runs **Claude Code** with **Opus 5.5**, effort **high**. That's what the
  mandates say. If you change a seat's model later, change its `Model:` line too.
- **Memory:** if `C:\Users\bradl\.claude\CLAUDE.md` exists, rename it to `CLAUDE.md.off` for the
  run. The rules say anything a seat loads from outside the room counts as hidden human input.

Restart all four seats and click **Recheck**. All four should be green.

## 10. Practice on the toy track

Make a **new room** (for example `toy-practice`) and add the four seats. Post this as the only
message, then stay out until the Lead says DONE:

```
@bradley121388/lead New job. Run it through the factory per your mandate. Report DONE when the last stage passes or the run has to stop.

Roster:
Lead = @bradley121388/lead
Developer = @bradley121388/developer
Reviewer = @bradley121388/reviewer
Verifier = @bradley121388/verifier

Workspace root: C:\Users\bradl\band
Kickoff package (specs and checks): C:\Users\bradl\band\starfield-buildathon-2026
Track: toy
Result repository: C:\Users\bradl\band\band-work\toy-result   (commit here; there is no remote, so skip pushing)
Stages: 4. Folder per stage: stage-1/ ... stage-4/, each a complete service with its own Dockerfile, RUN.md and source. Stage n starts as a copy of stage n-1 (no nested .git).

Specs, one per stage (open each only when its stage starts):
  C:\Users\bradl\band\starfield-buildathon-2026\challenges\toy\spec\stage-1.md ... stage-4.md

How to check a stage N (one check at a time on this machine; use a new --out folder name every run, e.g. toy-s1-01, toy-s1-02):
  fast:  wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness run --track toy --repo /mnt/c/Users/bradl/band/band-work/toy-result --stage N --out /mnt/c/Users/bradl/band/band-work/checks/<new-name>"
  final: the same command with --mode isolated added
A stage-N folder counts when the check prints "claimed stage: N". The next stage's suite is expected to fail.
Repository check (layout, seat files, credential scan): wsl -d Ubuntu-24.04 -e bash -lc "cd /mnt/c/Users/bradl/band/starfield-buildathon-2026 && ~/harness-venv/bin/python -m harness check /mnt/c/Users/bradl/band/band-work/toy-result --track toy"
  (room.json and usage.json are added by the human after the run; ignore findings about them)

Build each stage from its own spec, starting from the previous stage's code. Do not open a later spec until the stage before it is complete, and do not change a stage folder once the next spec is open. Keep every seat busy within the current stage.
```

When it's done, tell Claude "check the toy run" and say where the toy-result folder is.

## 11. The real run (after the toy run looks good)

Claude will give you the job message for the Exposure track. It uses a fresh room, a fresh result
repo on GitHub, and nothing typed in the room after the job message.
