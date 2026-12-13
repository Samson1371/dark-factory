# Setup steps: add the Lead seat and run a practice job

Do these in order. Each step says where to do it.

## 1. Merge the changes (GitHub, in your browser)

1. Go to https://github.com/Samson1371/dark-factory
2. You'll see a yellow bar that says **lead-seat had recent pushes**. Click **Compare & pull request**.
   (No bar? Click **Pull requests** > **New pull request**, pick `lead-seat` on the right.)
3. Click **Create pull request**, then **Merge pull request**, then **Confirm merge**.

## 2. Update your dark-factory folder (PowerShell)

Open PowerShell in the dark-factory folder your seats work in, and run:

```powershell
git checkout main
git pull
```

If `git pull` gives an error, stop and send it to Claude.

## 3. Clear the old practice tags (PowerShell, same folder)

The first practice run left `stage-1-pass` and `stage-2-pass` tags on your computer. The Lead can't
reuse those names until they're gone.

```powershell
git tag -l "stage-*" | ForEach-Object { git tag -d $_ }
```

## 4. Create the Lead seat (Band Desktop)

Make it the same way you made the other four seats:

- Runtime: **Claude Code**
- Name: **lead**, so its handle is `@bradley121388/lead`
- Working folder: the same dark-factory folder as the other seats
- Standing prompt: the whole contents of `mandates/lead.md`

Then add the Lead to your room.

## 5. Load the new mandates into the other four seats (Band Desktop)

All four mandates changed: everyone reports to the Lead now. For each seat, replace its standing
prompt with the new file:

| Seat     | File                    |
|----------|-------------------------|
| Planner  | `mandates/planner.md`   |
| Builder (developer) | `mandates/builder.md` |
| Reviewer | `mandates/reviewer.md`  |
| Verifier | `mandates/verifier.md`  |

## 6. Restart the seats

Close every Claude Code window the seats run in and start them again, so each one loads its new
mandate. Then click **Recheck** in Band Desktop and make sure all five seats are green.

## 7. Make a practice branch (PowerShell, same folder)

This keeps the practice run off `main`, so `main` stays clean for the real event.

```powershell
git checkout -b practice-run-2
git push -u origin practice-run-2
```

## 8. Start the practice run (Band Desktop room)

1. Open `FACTORY.md` and copy the message under **The one human message**.
2. Open the practice job and copy the job text between the two `--- JOB ---` lines. Use
   `practice/JOB-3-security.md` (security system API). `practice/JOB-2.md` (inventory) is a spare.
3. Paste the job where the message says `<paste the full task text exactly as published>`.
4. Post it in the room.

Then hands off. Don't type in the room until the Lead posts DONE. The rules say one human message.

## 9. Watch for these

- The Lead sends every order, and every seat reports back to the Lead.
- In stage 3, the Planner marks the replaced rule as superseded (the "What to watch for" list in
  the job file says which one).
- If the Verifier fails a stage, the FIX goes back to the Builder through the Lead.
- Tags show up on GitHub: on the repo page, click the branch menu, then the **Tags** tab.
- Commits show names like **Builder seat** and **Verifier seat**.
- The Lead writes `AAR.md` before DONE.

When it's done, tell Claude "check practice-run-2 on my GitHub" for a review.

## 10. Before the real run on Monday

1. Go back to `main` and clear the practice tags, on your computer and on GitHub:

   ```powershell
   git checkout main
   git tag -l "stage-*" | ForEach-Object { git push origin --delete $_; git tag -d $_ }
   ```

2. Fill in the **Model** column in `FACTORY.md` (which Claude model each seat runs).
3. Don't change any mandate after kickoff.
