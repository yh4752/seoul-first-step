import { createServer } from 'node:http';

const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');

  const path = request.url.split('?')[0];
  if (path !== '/health') {
    response.statusCode = 404;
    response.end(JSON.stringify({ code: 'NOT_FOUND' }));
    return;
  }

  if (request.method !== 'GET') {
    response.statusCode = 405;
    response.setHeader('Allow', 'GET');
    response.end(JSON.stringify({ code: 'METHOD_NOT_ALLOWED' }));
    return;
  }

  response.end(JSON.stringify({ status: 'ok' }));
});

server.listen(port, host, () => {
  console.log(`Seoul First Step API listening on http://${host}:${port}`);
});
