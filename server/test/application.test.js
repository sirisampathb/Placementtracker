const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const connectDatabase = require('../config/database');
const { app } = require('../server');

let database;
let server;
let baseUrl;

async function startListener() {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

async function stopListener() {
  if (!server) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  server = undefined;
}

before(async () => {
  database = await MongoMemoryServer.create();
  await connectDatabase(database.getUri());
  assert.equal(mongoose.connection.name, 'placementtracker');
  await startListener();
});

after(async () => {
  await stopListener();
  await mongoose.disconnect();
  if (database) await database.stop();
});

test('MongoDB connection and application CRUD persist records across listener restarts', async () => {
  assert.equal(mongoose.connection.readyState, 1);

  const healthResponse = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthResponse.status, 200);
  assert.deepEqual(await healthResponse.json(), {
    status: 'ok',
    database: 'connected',
  });
  const allowedOrigin = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'http://localhost:5173' },
  });
  assert.equal(
    allowedOrigin.headers.get('access-control-allow-origin'),
    'http://localhost:5173',
  );
  const untrustedOrigin = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://untrusted.example' },
  });
  assert.equal(
    untrustedOrigin.headers.get('access-control-allow-origin'),
    'http://localhost:5173',
  );
  assert.notEqual(
    untrustedOrigin.headers.get('access-control-allow-origin'),
    'https://untrusted.example',
  );

  const emptyList = await fetch(`${baseUrl}/api/applications`);
  assert.equal(emptyList.status, 200);
  assert.deepEqual(await emptyList.json(), []);

  const invalidCompany = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: '  ', role: 'Developer', status: 'Applied' }),
  });
  assert.equal(invalidCompany.status, 400);
  assert.match((await invalidCompany.json()).error, /Company name is required/);

  const invalidStatus = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: 'Acme', role: 'Developer', status: 'Unknown' }),
  });
  assert.equal(invalidStatus.status, 400);

  const createResponse = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: '  Acme  ', role: ' Developer ', status: 'Applied' }),
  });
  assert.equal(createResponse.status, 201);
  const created = await createResponse.json();
  assert.match(created.id, /^[a-f\d]{24}$/i);
  assert.equal(created.companyName, 'Acme');
  assert.equal(created.role, 'Developer');
  assert.equal(created.status, 'Applied');
  assert.ok(created.createdAt);
  assert.ok(created.updatedAt);

  const allResponse = await fetch(`${baseUrl}/api/applications`);
  assert.deepEqual(await allResponse.json(), [created]);

  const byIdResponse = await fetch(`${baseUrl}/api/applications/${created.id}`);
  assert.equal(byIdResponse.status, 200);
  assert.deepEqual(await byIdResponse.json(), created);

  const invalidId = await fetch(`${baseUrl}/api/applications/not-an-object-id`);
  assert.equal(invalidId.status, 400);
  const missingId = await fetch(`${baseUrl}/api/applications/0123456789abcdef01234567`);
  assert.equal(missingId.status, 404);

  const invalidUpdate = await fetch(`${baseUrl}/api/applications/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: '', status: 'Offer' }),
  });
  assert.equal(invalidUpdate.status, 400);

  const updateResponse = await fetch(`${baseUrl}/api/applications/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      companyName: 'Acme Labs',
      role: 'Engineer',
      status: 'Interviewing',
    }),
  });
  assert.equal(updateResponse.status, 200);
  const updated = await updateResponse.json();
  assert.equal(updated.companyName, 'Acme Labs');
  assert.equal(updated.role, 'Engineer');
  assert.equal(updated.status, 'Interviewing');
  assert.equal(updated.id, created.id);

  const checkpointFourStatusUpdate = await fetch(
    `${baseUrl}/api/applications/${created.id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'Acme Labs',
        role: 'Engineer',
        status: 'Assessment',
      }),
    },
  );
  assert.equal(checkpointFourStatusUpdate.status, 200);
  assert.equal((await checkpointFourStatusUpdate.json()).status, 'Assessment');

  await stopListener();
  await startListener();
  const afterRestart = await fetch(`${baseUrl}/api/applications/${created.id}`);
  assert.equal(afterRestart.status, 200);
  const persisted = await afterRestart.json();
  assert.equal(persisted.companyName, 'Acme Labs');
  assert.equal(persisted.status, 'Assessment');

  const deleteResponse = await fetch(`${baseUrl}/api/applications/${created.id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 204);

  const deletedLookup = await fetch(`${baseUrl}/api/applications/${created.id}`);
  assert.equal(deletedLookup.status, 404);
  const deleteMissing = await fetch(
    `${baseUrl}/api/applications/0123456789abcdef01234567`,
    { method: 'DELETE' },
  );
  assert.equal(deleteMissing.status, 404);

  const malformedJson = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"companyName":',
  });
  assert.equal(malformedJson.status, 400);
  assert.match((await malformedJson.json()).error, /invalid JSON/i);

  const unknownRoute = await fetch(`${baseUrl}/api/unknown?token=private-value`);
  assert.equal(unknownRoute.status, 404);
  const unknownRouteBody = await unknownRoute.json();
  assert.equal(unknownRouteBody.error, 'Route not found.');
  assert.equal(JSON.stringify(unknownRouteBody).includes('private-value'), false);
});
