# To-do service

A small HTTP JSON API with no dependencies beyond Node.js. To-dos are kept in memory and are lost on restart.

## Build and run

```sh
docker build -t todo .
docker run -d --name todo --network none todo
```

With `--network none` there is no port mapping, so call the service from inside the container:

```sh
docker exec todo curl -s -X POST -H "Content-Type: application/json" -d '{"title":"buy milk"}' http://localhost:8080/todos
```

The port defaults to `8080`; set the `PORT` environment variable to change it.

## API

| Request                   | Body                   | Success                        |
|---------------------------|------------------------|--------------------------------|
| `POST /todos`             | `{"title":"buy milk"}` | `201` with `{id, title, done}` |
| `GET /todos`              |                        | `200` with an array            |
| `GET /todos?done=true`    |                        | `200` with the done to-dos     |
| `GET /todos?done=false`   |                        | `200` with the not-done to-dos |
| `PATCH /todos/<id>`       | `{"done":true}`        | `200` with the to-do           |
| `DELETE /todos/<id>`      |                        | `204`                          |

Errors are returned as `{"error": "..."}` with status `400`, `404`, `405` or `413`.

## Test

```sh
docker exec todo sh -c "node --test"
```

## Machine-read lines

READY: curl -fsS -o /dev/null http://localhost:${PORT:-8080}/todos
TEST: node --test
