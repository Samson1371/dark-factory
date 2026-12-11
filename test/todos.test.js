'use strict';

const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const { createInterface } = require('node:readline');
const { createServer } = require('../src/app');

let server;
let base;

beforeEach(async () => {
  server = createServer({ log: () => {} });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

afterEach(() => {
  server.closeAllConnections();
  server.close();
});

function add(body) {
  return fetch(`${base}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function list() {
  const res = await fetch(`${base}/todos`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/json');
  return res.json();
}

const remove = (id) => fetch(`${base}/todos/${id}`, { method: 'DELETE' });

test('AC-1.1: adding a to-do returns 201 with an id and the title', async () => {
  const res = await add({ title: 'buy milk' });
  assert.equal(res.status, 201);
  assert.equal(res.headers.get('content-type'), 'application/json');
  const todo = await res.json();
  assert.ok('id' in todo);
  assert.equal(todo.title, 'buy milk');
});

test('AC-1.2: listing returns every added to-do with the same id and title', async () => {
  assert.deepEqual(await list(), []);
  const first = await (await add({ title: 'buy milk' })).json();
  const second = await (await add({ title: 'walk dog' })).json();
  assert.notEqual(first.id, second.id);
  assert.deepEqual(await list(), [first, second]);
});

test('AC-1.3: deleting by id removes only that to-do', async () => {
  const first = await (await add({ title: 'buy milk' })).json();
  const second = await (await add({ title: 'walk dog' })).json();
  assert.equal((await remove(first.id)).status, 204);
  assert.deepEqual(await list(), [second]);
  assert.equal((await remove(first.id)).status, 404);
});

test('AC-1.4: the service entry point starts and answers on the configured port', { timeout: 10_000 }, async (t) => {
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'src', 'main.js')], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(() => child.kill());
  const port = await new Promise((resolve, reject) => {
    child.on('exit', (code) => reject(new Error(`service exited with ${code}`)));
    createInterface({ input: child.stdout }).on('line', (line) => {
      const match = /^listening on port (\d+)$/.exec(line);
      if (match) resolve(match[1]);
    });
  });
  assert.equal((await fetch(`http://127.0.0.1:${port}/todos`)).status, 200);
});

const patch = (id, body) =>
  fetch(`${base}/todos/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

async function addDoneAndOpen() {
  const first = await (await add({ title: 'buy milk' })).json();
  const open = await (await add({ title: 'walk dog' })).json();
  const done = await (await patch(first.id, { done: true })).json();
  return { done, open };
}

async function listWhere(query) {
  const res = await fetch(`${base}/todos?${query}`);
  assert.equal(res.status, 200);
  return res.json();
}

test('AC-2.1: marking a to-do done changes only that to-do', async () => {
  const first = await (await add({ title: 'buy milk' })).json();
  const second = await (await add({ title: 'walk dog' })).json();
  assert.equal(first.done, false);
  assert.deepEqual(await list(), [first, second]);

  const res = await patch(first.id, { done: true });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ...first, done: true });
  assert.deepEqual(await list(), [{ ...first, done: true }, second]);
});

test('AC-2.2: ?done=true returns only the done to-dos', async () => {
  const { done } = await addDoneAndOpen();
  assert.deepEqual(await listWhere('done=true'), [done]);
});

test('AC-2.3: ?done=false returns only the not-done to-dos', async () => {
  const { open } = await addDoneAndOpen();
  assert.deepEqual(await listWhere('done=false'), [open]);
});

test('a bad done value or unknown id is rejected and changes nothing', async () => {
  const todo = await (await add({ title: 'buy milk' })).json();
  for (const body of [{}, { done: 'true' }, { done: 1 }, null]) {
    assert.equal((await patch(todo.id, body)).status, 400, JSON.stringify(body));
  }
  assert.equal((await patch(99, { done: true })).status, 404);
  for (const query of ['done=yes', 'done=', 'done=true&done=false']) {
    assert.equal((await fetch(`${base}/todos?${query}`)).status, 400, query);
  }
  assert.deepEqual(await list(), [todo]);
});

test('invalid input gets a 400 and stores nothing', async () => {
  const bodies = ['', '{', 'null', '[]', '"x"', {}, { title: 5 }, { title: '   ' }, { title: 'a'.repeat(501) }];
  for (const body of bodies) {
    const res = await add(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(typeof (await res.json()).error, 'string');
  }
  assert.deepEqual(await list(), []);
});

test('an oversized body gets a 413', async () => {
  assert.equal((await add({ title: 'a'.repeat(100_000) })).status, 413);
});

test('unknown paths, ids and methods get 404 or 405', async () => {
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await remove('abc')).status, 404);
  assert.equal((await remove(99)).status, 404);
  const res = await fetch(`${base}/todos`, { method: 'PUT' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET, POST');
});
