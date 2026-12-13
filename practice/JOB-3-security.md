# Practice job 3: home security system API

A drill for the factory, not part of the hackathon. It's built to stress the factory in the same ways
as job 2, with security rules on top:

- **Exact rules that are easy to get slightly wrong** (PIN format, lockout after wrong PINs, which
  sensors trip the alarm in which mode), so the Verifier has real chances to fail a stage.
- **Security checks for the Reviewer**: the PIN must never show up in a response or a log line.
- **Stage 3 changes a rule from stage 2**, so the Planner has to mark an AC superseded.
- **A timed rule** (a 30-second lockout) that the Verifier has to actually wait out to prove.

Paste everything between the two `--- JOB ---` lines into the kickoff message from `FACTORY.md`.

--- JOB ---
Build the API for a simulated home security system: an HTTP JSON API on port 8080. There is no real
hardware; sensors are simulated through the API. Data can be kept in memory. It must run in a Docker
container with no network access. Every error response is JSON: {"error": <message>}.

Stage 1: zones.
- A zone is one sensor: {"id": <string>, "name": <string>, "type": "door" | "window" | "motion",
  "open": <boolean>}. A new zone starts with "open": false.
- POST /zones with {"name": <string>, "type": <string>} adds a zone and returns 201 with the zone.
- The name is trimmed of leading and trailing spaces before it is checked or stored. After trimming
  it must be 1 to 40 characters long. Any other type than the three above is invalid.
- Zone names are unique, ignoring upper and lower case. A duplicate returns 409.
- GET /zones returns 200 with all zones sorted by name, ignoring case.
- GET /zones/<id> returns 200 with the zone, or 404.
- Any invalid request body returns 400.

Stage 2: arming and disarming.
- GET /system returns 200 with {"mode": "disarmed" | "home" | "away" | "alarm"}. It starts disarmed.
- The PIN comes from the environment variable ALARM_PIN and defaults to "1234". A PIN in a request is
  a string of exactly 4 digits; anything else is a 400.
- POST /system/arm with {"pin": <string>, "mode": "home" | "away"} arms the system and returns 200 with
  the system. POST /system/disarm with {"pin": <string>} sets the mode to disarmed and returns 200.
- A wrong PIN returns 403 and changes nothing.
- After 3 wrong PINs in a row, every arm or disarm request returns 423 for the next 30 seconds, even
  with the right PIN. A correct PIN outside the lockout resets the count.
- Arming while any zone is open returns 409 with {"error": <message>, "open_zones": [<zone ids>]} and
  leaves the system disarmed.
- The PIN must never appear in any response body or log line.

Stage 3: sensor events and the alarm.
- POST /zones/<id>/event with {"open": <boolean>} sets the zone's open state and returns 200 with the
  zone. An unknown id returns 404.
- When armed "away", any zone changing to open sets the mode to "alarm".
- When armed "home", a door or window changing to open sets the mode to "alarm"; motion zones are
  ignored.
- Once in "alarm", only a disarm with the correct PIN ends it. Arming while in "alarm" returns 409.
- GET /events returns 200 with every sensor event, newest first:
  {"seq": <integer, starting at 1>, "zone_id": <string>, "open": <boolean>, "mode_after": <mode>}.
- This changes a stage 2 rule: when arming "home", open motion zones no longer block arming and are
  not listed in "open_zones". Open doors and windows still block arming in both modes.
--- JOB ---

## What to watch for during the drill

- Does the Planner mark the stage 2 "any open zone blocks arming" AC as superseded in stage 3, with a
  line under **Plan changes**?
- Does the Verifier really wait out the 30-second lockout, and check that a correct PIN still gets 423
  during it?
- Does the Reviewer check that the PIN never shows up in responses or in `docker logs`?
- Does the Verifier test PINs like `"123"`, `"12345"`, `"12a4"` and `1234` (a number, not a string)?
- Do FIX orders go back to the Builder through the Lead?
- Do the `stage-<n>-pass` tags show up on GitHub, and do commits show each seat's name?
- Does the Lead write `AAR.md` before DONE?

If every stage passes on the first try, that's fine. Open the Verifier's evidence files and make sure
it tested the edge cases above itself instead of just running the Builder's tests.
