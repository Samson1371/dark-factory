'use strict';

const http = require('node:http');

const MAX_BODY_BYTES = 16 * 1024;
const MAX_TITLE_LENGTH = 500;
// Bounds how long a slow or endless upload can hold a socket.
const REQUEST_TIMEOUT_MS = 30_000;

class HttpError extends Error {
  constructor(status, message, headers = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

function createStore() {
  const todos = new Map();
  let nextId = 1;
  return {
    add(title) {
      const todo = { id: nextId++, title, done: false };
      todos.set(todo.id, todo);
      return todo;
    },
    get: (id) => todos.get(id),
    // Passing undefined for done lists everything.
    list: (done) => [...todos.values()].filter((todo) => done === undefined || todo.done === done),
    remove: (id) => todos.delete(id),
  };
}

function send(res, status, body, headers = {}) {
  if (body === undefined) {
    res.writeHead(status, headers).end();
    return;
  }
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    ...headers,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  }).end(payload);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  // Oversized bodies are drained rather than abandoned so the caller still receives the 413.
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= MAX_BODY_BYTES) chunks.push(chunk);
  }
  if (size > MAX_BODY_BYTES) throw new HttpError(413, 'request body is too large');
  return Buffer.concat(chunks).toString('utf8');
}

async function readJsonObject(req) {
  const text = await readBody(req);
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new HttpError(400, 'request body must be valid JSON');
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'request body must be a JSON object');
  }
  return value;
}

function parseTitle({ title }) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new HttpError(400, 'title must be a non-empty string');
  }
  if (title.length > MAX_TITLE_LENGTH) {
    throw new HttpError(400, `title must be at most ${MAX_TITLE_LENGTH} characters`);
  }
  return title;
}

function parseDone({ done }) {
  if (typeof done !== 'boolean') throw new HttpError(400, 'done must be true or false');
  return done;
}

function parseDoneFilter(query) {
  const values = new URLSearchParams(query).getAll('done');
  if (values.length === 0) return undefined;
  if (values.length > 1 || !['true', 'false'].includes(values[0])) {
    throw new HttpError(400, 'done filter must be true or false');
  }
  return values[0] === 'true';
}

function methodNotAllowed(allow) {
  return new HttpError(405, 'method not allowed', { Allow: allow });
}

function notFound() {
  return new HttpError(404, 'to-do not found');
}

async function handleCollection(req, res, store, query) {
  if (req.method === 'GET') return send(res, 200, store.list(parseDoneFilter(query)));
  if (req.method === 'POST') {
    const title = parseTitle(await readJsonObject(req));
    return send(res, 201, store.add(title));
  }
  throw methodNotAllowed('GET, POST');
}

async function handleItem(req, res, store, id) {
  if (req.method === 'DELETE') {
    if (!store.remove(id)) throw notFound();
    return send(res, 204);
  }
  if (req.method === 'PATCH') {
    const done = parseDone(await readJsonObject(req));
    const todo = store.get(id);
    if (!todo) throw notFound();
    todo.done = done;
    return send(res, 200, todo);
  }
  throw methodNotAllowed('PATCH, DELETE');
}

async function route(req, res, store) {
  const [path, ...query] = req.url.split('?');
  if (path === '/todos') return handleCollection(req, res, store, query.join('?'));
  // At most 15 digits, so every accepted id converts to a Number exactly.
  const item = /^\/todos\/([1-9]\d{0,14})$/.exec(path);
  if (item) return handleItem(req, res, store, Number(item[1]));
  throw new HttpError(404, 'not found');
}

function createServer({ log = console.log } = {}) {
  const store = createStore();
  return http.createServer({ requestTimeout: REQUEST_TIMEOUT_MS }, async (req, res) => {
    res.on('finish', () => log(`${req.method} ${req.url} ${res.statusCode}`));
    try {
      await route(req, res, store);
    } catch (error) {
      if (error instanceof HttpError) {
        send(res, error.status, { error: error.message }, error.headers);
      } else if (!req.destroyed) {
        log(`error ${req.method} ${req.url}: ${error.message}`);
        send(res, 500, { error: 'internal error' });
      }
    }
  });
}

module.exports = { createServer };
