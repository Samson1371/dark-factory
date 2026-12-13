# Practice job 2: inventory service

A drill for the factory, not part of the hackathon. It's harder than the to-do job on purpose:

- **Exact validation rules** that are easy to get slightly wrong, so the Verifier has a real chance
  to fail a stage and the FIX loop gets exercised.
- **Stage 3 changes a rule from stage 1**, so the Planner has to mark an AC superseded and the
  Builder has to change an old test without it counting as weakening.
- **Three stages**, so regression checks matter.

Paste everything between the two `--- JOB ---` lines into the kickoff message from `FACTORY.md`.

--- JOB ---
Build a small inventory web service: an HTTP JSON API on port 8080. Data can be kept in memory. It must
run in a Docker container with no network access.

Stage 1: items.
- POST /items with {"name": <string>, "quantity": <integer>} adds an item and returns 201 with the
  item: {"id": <string>, "name": <string>, "quantity": <integer>}.
- The name is trimmed of leading and trailing spaces before it is checked or stored. After trimming
  it must be 1 to 60 characters long.
- The quantity must be a whole number from 0 to 10000. 5.0, "5" and true are not valid quantities.
- Names are unique, ignoring upper and lower case. Adding "Hammer" when "hammer" exists returns 409.
- GET /items returns 200 with all items, sorted by name ignoring case. If two names are the same
  ignoring case, the item added first comes first.
- GET /items/<id> returns 200 with the item, or 404 if there is no such item.
- Any invalid request body returns 400. Every error response is JSON: {"error": <message>}.

Stage 2: stock changes.
- POST /items/<id>/adjust with {"delta": <integer>} adds delta to the quantity (delta can be negative)
  and returns 200 with the updated item.
- delta must be a whole number other than 0. Anything else returns 400.
- If the result would go below 0 or above 10000, return 409 and leave the quantity unchanged.
- An unknown id returns 404.

Stage 3: archiving.
- DELETE /items/<id> archives the item instead of removing it, and returns 200 with the item, which
  now includes "archived": true. Items that are not archived include "archived": false everywhere.
- GET /items no longer shows archived items. GET /items?include=archived shows all items, archived
  ones included, in the same order as before.
- GET /items/<id> still returns an archived item.
- Adjusting an archived item returns 409 and changes nothing.
- This changes a stage 1 rule: names now only have to be unique among items that are not archived.
  Adding "Hammer" while the only "hammer" is archived returns 201.
- Archiving an item that is already archived returns 409.
--- JOB ---

## What to watch for during the drill

- Does the Planner mark the stage 1 uniqueness AC as superseded in stage 3, with a line under
  **Plan changes**?
- Does the Verifier catch an edge case the Builder missed (for example `5.0` accepted as a quantity,
  or a name of 61 characters after trimming), and does the FIX make it back to the Builder through the
  Lead?
- Does the Lead push the `stage-<n>-pass` tags so they show up on GitHub?
- Do the commits show up under each seat's name?
- Does the Lead write `AAR.md` before DONE?

If every stage passes on the first try, that's fine. Check the Verifier's evidence files to make sure
it actually tested the edge cases above and didn't just run the Builder's tests.
