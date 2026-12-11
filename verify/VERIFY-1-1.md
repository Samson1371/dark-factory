# VERIFY - stage 1, attempt 1

- Commit: `3278d68` (AC-1.4: Dockerfile and RUN.md for offline run)
- Date: 2026-12-11
- Docker server: 29.10.1 (Windows host, Git Bash)
- **Verdict: PASS**

## 1. Offline check

Command: `bash verify/checks/offline_check.sh --keep 3278d68`
Exit: **0** (clean clone, `--network none`). Container `df-check-3278d68`.
`docker inspect -f '{{.HostConfig.NetworkMode}}'` -> `none`; `ls /sys/class/net` inside -> `lo` only.

Full output:

```text

== 1/6 clean clone of 3278d68 ==
checked out 3278d68 into a fresh temp folder

== 2/6 read RUN.md ==
READY: curl -fsS -o /dev/null http://localhost:${PORT:-8080}/todos
TEST:  node --test

== 3/6 docker build ==
#0 building with "desktop-linux" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 244B 0.0s done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/node:22.23.3-bookworm
#2 DONE 0.0s

#3 [internal] load .dockerignore
#3 transferring context: 2B done
#3 DONE 0.0s

#4 [internal] load build context
#4 transferring context: 7.75kB done
#4 DONE 0.0s

#5 [1/4] FROM docker.io/library/node:22.23.3-bookworm@sha256:69a5713e7f4997e96d579aafd78734810e0dac0dd5ee4621d72c27a2891a4088
#5 resolve docker.io/library/node:22.23.3-bookworm@sha256:69a5713e7f4997e96d579aafd78734810e0dac0dd5ee4621d72c27a2891a4088 0.0s done
#5 DONE 0.0s

#6 [2/4] WORKDIR /app
#6 CACHED

#7 [3/4] COPY src ./src
#7 CACHED

#8 [4/4] COPY test ./test
#8 CACHED

#9 exporting to image
#9 exporting layers 0.0s done
#9 exporting manifest sha256:ba14031c48819ebe3daa28216dcdd39f81e1cd0a84ab9f6186e329a7543bd72a done
#9 exporting config sha256:1eb4b0709b71221cb3e5823e97cef475f1e74a386df701c560e517cd12853fa5 done
#9 exporting attestation manifest sha256:3c07096f0fd82e8b1c4dca88098ba525e6069c145e168ad7f108230c168cb847 0.0s done
#9 exporting manifest list sha256:9b06b9a3e03530c979e29ea05ceb1032997fb79206f561340fb9e11cf7bc1da1 0.0s done
#9 naming to docker.io/library/df-check:3278d68 done
#9 unpacking to docker.io/library/df-check:3278d68 0.0s done
#9 DONE 0.2s

View build details: docker-desktop://dashboard/build/desktop-linux/desktop-linux/wfo48x99w460q0ts4t4gx20xa

== 4/6 start container with --network none ==
container: df-check-3278d68

== 5/6 wait for READY (up to 90s) ==
ready after 0s

== 6/6 run TEST inside the container ==
TAP version 13
# Subtest: AC-1.1: adding a to-do returns 201 with an id and the title
ok 1 - AC-1.1: adding a to-do returns 201 with an id and the title
  ---
  duration_ms: 61.634694
  type: 'test'
  ...
# Subtest: AC-1.2: listing returns every added to-do with the same id and title
ok 2 - AC-1.2: listing returns every added to-do with the same id and title
  ---
  duration_ms: 20.917099
  type: 'test'
  ...
# Subtest: AC-1.3: deleting by id removes only that to-do
ok 3 - AC-1.3: deleting by id removes only that to-do
  ---
  duration_ms: 18.453998
  type: 'test'
  ...
# Subtest: AC-1.4: the service entry point starts and answers on the configured port
ok 4 - AC-1.4: the service entry point starts and answers on the configured port
  ---
  duration_ms: 52.953496
  type: 'test'
  ...
# Subtest: invalid input gets a 400 and stores nothing
ok 5 - invalid input gets a 400 and stores nothing
  ---
  duration_ms: 25.500898
  type: 'test'
  ...
# Subtest: an oversized body gets a 413
ok 6 - an oversized body gets a 413
  ---
  duration_ms: 5.9202
  type: 'test'
  ...
# Subtest: unknown paths, ids and methods get 404 or 405
ok 7 - unknown paths, ids and methods get 404 or 405
  ---
  duration_ms: 8.703299
  type: 'test'
  ...
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 275.838177

RESULT: PASS - commit 3278d68 built from a clean clone and passed its tests with --network none
container left running: df-check-3278d68   (remove with: docker rm -f df-check-3278d68)
```

## 2. AC checks (my own commands, inside the container)

All commands: `docker exec df-check-3278d68 sh -c "<cmd>"`, `B=http://localhost:8080`.

### AC-1.1 Add a to-do - PASS
- Ran: `curl -s -i -X POST -H 'Content-Type: application/json' -d '{"title":"buy milk"}' $B/todos`
- Expected: 201, `Content-Type: application/json`, object with `id` and `"title":"buy milk"`.
- Got:
  ```text
  HTTP/1.1 201 Created
  Content-Type: application/json
  {"id":1,"title":"buy milk"}
  ```

### AC-1.2 List all to-dos - PASS
- Ran: two more adds (`walk dog` -> `{"id":2,"title":"walk dog"}` 201, `pay rent` -> `{"id":3,"title":"pay rent"}`), then `curl -s -i $B/todos`
- Expected: 200, `Content-Type: application/json`, array containing every added to-do with the same id and title.
- Got:
  ```text
  HTTP/1.1 200 OK
  Content-Type: application/json
  [{"id":1,"title":"buy milk"},{"id":2,"title":"walk dog"},{"id":3,"title":"pay rent"}]
  ```

### AC-1.3 Delete one by id - PASS
- Ran: `curl -s -i -X DELETE $B/todos/2`, then `curl -s -w ' [%{http_code}]' $B/todos`
- Expected: 2xx; following list lacks id 2 and still has the others.
- Got: `HTTP/1.1 204 No Content`; list -> `[{"id":1,"title":"buy milk"},{"id":3,"title":"pay rent"}] [200]`
- Extra (not gated, A5): repeat DELETE of id 2 -> `{"error":"to-do not found"} [404]`; body `notjson` -> 400 `request body must be valid JSON`; body `{}` -> 400 `title must be a non-empty string`; service still answering afterwards, container running, 0 restarts.

### AC-1.4 Runs in Docker with no network - PASS
- Ran: `bash verify/checks/offline_check.sh --keep 3278d68` (section 1).
- Expected: exit 0 - image builds from clean clone, `--network none`, READY succeeds, TEST exits 0.
- Got: exit 0; ready after build, `node --test` 7/7 pass.

## 3. Official tests

None shipped with the job (PLAN.md).

## 4. RUN.md as written

From a separate fresh clone at `3278d68`, ran the RUN.md steps verbatim:

| Step | Result |
|------|--------|
| `docker build -t todo .` | exit 0 |
| `docker run -d --name todo --network none todo` | exit 0 |
| `docker exec todo curl -s -X POST -H "Content-Type: application/json" -d '{"title":"buy milk"}' http://localhost:8080/todos` | `{"id":1,"title":"buy milk"}`, exit 0 |
| `docker exec todo sh -c "node --test"` | 7 pass, 0 fail, exit 0 |

Container `todo` removed afterwards. Note: the build re-tagged an existing local `todo:latest` image.

## 5. Regression

Stage 1 is the first stage; nothing earlier to regress.

## Cleanup

`docker rm -f df-check-3278d68` after this file was written.
