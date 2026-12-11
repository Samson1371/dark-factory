# VERIFY - stage 2, attempt 1

- Commit: `d82586d` (AC-1.4: pin base image by digest; on top of 75057cd AC-2.1..2.3)
- Date: 2026-12-11
- Docker server: 29.10.1 (Windows host, Git Bash)
- **Verdict: PASS**

## 1. Offline check

Command: `bash verify/checks/offline_check.sh --keep d82586d`
Exit: **0** (clean clone, `--network none`). Container `df-check-d82586d`.
`docker inspect -f '{{.HostConfig.NetworkMode}}'` -> `none`; `ls /sys/class/net` inside -> `lo` only.

Full output:

```text

== 1/6 clean clone of d82586d ==
checked out d82586d into a fresh temp folder

== 2/6 read RUN.md ==
READY: curl -fsS -o /dev/null http://localhost:${PORT:-8080}/todos
TEST:  node --test

== 3/6 docker build ==
#0 building with "desktop-linux" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 316B 0.0s done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/node:22.23.3-bookworm@sha256:69a5713e7f4997e96d579aafd78734810e0dac0dd5ee4621d72c27a2891a4088
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 11.03kB 0.0s done
#4 DONE 0.0s

#5 [1/4] FROM docker.io/library/node:22.23.3-bookworm@sha256:69a5713e7f4997e96d579aafd78734810e0dac0dd5ee4621d72c27a2891a4088
#5 resolve docker.io/library/node:22.23.3-bookworm@sha256:69a5713e7f4997e96d579aafd78734810e0dac0dd5ee4621d72c27a2891a4088 0.0s done
#5 DONE 0.0s

#6 [3/4] COPY src ./src
#6 CACHED

#7 [2/4] WORKDIR /app
#7 CACHED

#8 [4/4] COPY test ./test
#8 CACHED

#9 exporting to image
#9 exporting layers 0.0s done
#9 exporting manifest sha256:361e66a60a0e843a3886b9a926bfb86e759f1b3291c625d278e0c266e93a3c68 done
#9 exporting config sha256:5a8abe05046d8bbf250195e9eaa2e75c91b1aa1829ccb96ef1464a6fe285bd68 done
#9 exporting attestation manifest sha256:65a49ea94d63b5e8d606e68e5f587c967cca345c03a93742ba3e556409057274 0.0s done
#9 exporting manifest list sha256:c866bf14c122b7b016bc3fc7299592a1118c35184a27926ffd477c7d96ae4d21 0.0s done
#9 naming to docker.io/library/df-check:d82586d done
#9 unpacking to docker.io/library/df-check:d82586d 0.0s done
#9 DONE 0.2s

View build details: docker-desktop://dashboard/build/desktop-linux/desktop-linux/7261r470db07sifgs31jyqr0a

== 4/6 start container with --network none ==
container: df-check-d82586d

== 5/6 wait for READY (up to 90s) ==
ready after 0s

== 6/6 run TEST inside the container ==
TAP version 13
# Subtest: AC-1.1: adding a to-do returns 201 with an id and the title
ok 1 - AC-1.1: adding a to-do returns 201 with an id and the title
  ---
  duration_ms: 63.501649
  type: 'test'
  ...
# Subtest: AC-1.2: listing returns every added to-do with the same id and title
ok 2 - AC-1.2: listing returns every added to-do with the same id and title
  ---
  duration_ms: 22.239917
  type: 'test'
  ...
# Subtest: AC-1.3: deleting by id removes only that to-do
ok 3 - AC-1.3: deleting by id removes only that to-do
  ---
  duration_ms: 17.745714
  type: 'test'
  ...
# Subtest: AC-1.4: the service entry point starts and answers on the configured port
ok 4 - AC-1.4: the service entry point starts and answers on the configured port
  ---
  duration_ms: 48.154637
  type: 'test'
  ...
# Subtest: AC-2.1: marking a to-do done changes only that to-do
ok 5 - AC-2.1: marking a to-do done changes only that to-do
  ---
  duration_ms: 16.502313
  type: 'test'
  ...
# Subtest: AC-2.2: ?done=true returns only the done to-dos
ok 6 - AC-2.2: ?done=true returns only the done to-dos
  ---
  duration_ms: 13.493811
  type: 'test'
  ...
# Subtest: AC-2.3: ?done=false returns only the not-done to-dos
ok 7 - AC-2.3: ?done=false returns only the not-done to-dos
  ---
  duration_ms: 8.579906
  type: 'test'
  ...
# Subtest: a bad done value or unknown id is rejected and changes nothing
ok 8 - a bad done value or unknown id is rejected and changes nothing
  ---
  duration_ms: 17.239713
  type: 'test'
  ...
# Subtest: invalid input gets a 400 and stores nothing
ok 9 - invalid input gets a 400 and stores nothing
  ---
  duration_ms: 15.089412
  type: 'test'
  ...
# Subtest: an oversized body gets a 413
ok 10 - an oversized body gets a 413
  ---
  duration_ms: 6.049105
  type: 'test'
  ...
# Subtest: unknown paths, ids and methods get 404 or 405
ok 11 - unknown paths, ids and methods get 404 or 405
  ---
  duration_ms: 8.028806
  type: 'test'
  ...
1..11
# tests 11
# suites 0
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 318.069645

RESULT: PASS - commit d82586d built from a clean clone and passed its tests with --network none
container left running: df-check-d82586d   (remove with: docker rm -f df-check-d82586d)
```

## 2. AC checks (my own commands, inside the container)

All commands: `docker exec df-check-d82586d sh -c "<cmd>"`, `B=http://localhost:8080`. Run in the order listed on one fresh container.

### AC-1.1 Add a to-do - PASS
- Ran: `curl -s -i -X POST -H 'Content-Type: application/json' -d '{"title":"buy milk"}' $B/todos`
- Expected: 201, `Content-Type: application/json`, object with `id` and `"title":"buy milk"`.
- Got: `HTTP/1.1 201 Created`, `Content-Type: application/json`, `{"id":1,"title":"buy milk","done":false}`

### AC-1.2 List all to-dos - PASS
- Ran: added `walk dog` -> `{"id":2,"title":"walk dog","done":false}` [201] and `pay rent` -> `{"id":3,"title":"pay rent","done":false}` [201]; then `curl -s -i $B/todos`
- Expected: 200, `Content-Type: application/json`, array with every added to-do, same id and title.
- Got: `HTTP/1.1 200 OK`, `Content-Type: application/json`,
  `[{"id":1,"title":"buy milk","done":false},{"id":2,"title":"walk dog","done":false},{"id":3,"title":"pay rent","done":false}]`

### AC-2.1 Mark a to-do as done - PASS
- New to-dos have `"done": false` in the add response and in the list (above).
- Ran: `curl -s -i -X PATCH -H 'Content-Type: application/json' -d '{"done":true}' $B/todos/2`, then `curl -s $B/todos`
- Expected: 200 with the to-do and `"done": true`; list shows id 2 done and the others unchanged.
- Got: `HTTP/1.1 200 OK`, `{"id":2,"title":"walk dog","done":true}`; list
  `[{"id":1,"title":"buy milk","done":false},{"id":2,"title":"walk dog","done":true},{"id":3,"title":"pay rent","done":false}] [200]`

### AC-2.2 Filter by done - PASS
- Ran: `curl -s -i '$B/todos?done=true'` (data: id 2 done; ids 1, 3 not done)
- Expected: 200, array with every done to-do and no not-done to-do.
- Got: `HTTP/1.1 200 OK`, `Content-Type: application/json`, `[{"id":2,"title":"walk dog","done":true}]`

### AC-2.3 Filter by not done - PASS
- Ran: `curl -s -i '$B/todos?done=false'`
- Expected: 200, array with every not-done to-do and no done to-do.
- Got: `HTTP/1.1 200 OK`, `Content-Type: application/json`, `[{"id":1,"title":"buy milk","done":false},{"id":3,"title":"pay rent","done":false}]`

### AC-1.3 Delete one by id - PASS
- Ran: `curl -s -w '[%{http_code}]' -X DELETE $B/todos/3`, then `curl -s $B/todos`
- Expected: 2xx; list lacks id 3 and still has the others.
- Got: `[204]`; list `[{"id":1,"title":"buy milk","done":false},{"id":2,"title":"walk dog","done":true}] [200]`
- Filters after delete: `?done=true` -> `[{"id":2,...,"done":true}]`, `?done=false` -> `[{"id":1,...,"done":false}]`, both 200.

### AC-1.4 Runs in Docker with no network - PASS
- Ran: `bash verify/checks/offline_check.sh --keep d82586d` (section 1).
- Expected: exit 0 - image builds from clean clone, `--network none`, READY succeeds, TEST exits 0.
- Got: exit 0; ready after 0s; `node --test` 11/11 pass.

### Extra, not gated (A5, A6)
| Request | Got |
|---------|-----|
| PATCH /todos/1 `{"done":"yes"}` | 400 `{"error":"done must be true or false"}` |
| GET /todos?done=maybe | 400 `{"error":"done filter must be true or false"}` |
| PATCH /todos/99 `{"done":true}` | 404 `{"error":"to-do not found"}` |
| PATCH /todos/2 `{"done":false}` (undo) | 200 `{"id":2,"title":"walk dog","done":false}` |
| GET /todos after the above | 200, id 1 unchanged by the rejected PATCH |

Container still running, 0 restarts, after all checks.

## 3. Official tests

None shipped with the job (PLAN.md).

## 4. RUN.md as written

From a separate fresh clone at `d82586d`, ran the RUN.md steps verbatim:

| Step | Result |
|------|--------|
| `docker build -t todo .` | exit 0 |
| `docker run -d --name todo --network none todo` | exit 0 |
| `docker exec todo curl -s -X POST -H "Content-Type: application/json" -d '{"title":"buy milk"}' http://localhost:8080/todos` | `{"id":1,"title":"buy milk","done":false}`, exit 0 |
| `docker exec todo sh -c "node --test"` | 11 pass, 0 fail, exit 0 |

The API table in RUN.md matches observed behaviour (PATCH 200, filters 200, DELETE 204). Container `todo` removed afterwards.

## 5. Regression (stage 1)

AC-1.1, AC-1.2, AC-1.3, AC-1.4 re-checked on this commit (section 2): all PASS.

## Cleanup

`docker rm -f df-check-d82586d` after this file was written.
