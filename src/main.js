'use strict';

const { createServer } = require('./app');

const port = Number(process.env.PORT || 8080);
const server = createServer();

server.listen(port, () => console.log(`listening on port ${server.address().port}`));

// As PID 1 in a container, Node ignores SIGTERM unless it is handled.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => process.exit(0));
}
