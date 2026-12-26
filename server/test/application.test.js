const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../server');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health and application CRUD return expected results and errors', async () => {
  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const emptyList = await fetch(`${baseUrl}/api/applications`);
  assert.equal(emptyList.status, 200);
  assert.deepEqual(await emptyList.json(), []);

  const invalidCompany = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: '   ', role: 'Developer', status: 'Applied' }),
  });
  assert.equal(invalidCompany.status, 400);
  assert.match((await invalidCompany.json()).error, /Company name is required/);

  const invalidStatus = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: 'Acme', role: 'Developer', status: 'Unknown' }),
  });
  assert.equal(invalidStatus.status, 400);

  const createdResponse = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: '  Acme  ', role: ' Developer ', status: 'Applied' }),
  });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.deepEqual(created, {
    id: '1',
    companyName: 'Acme',
    role: 'Developer',
    status: 'Applied',
  });

  const allResponse = await fetch(`${baseUrl}/api/applications`);
  assert.deepEqual(await allResponse.json(), [created]);

  const byIdResponse = await fetch(`${baseUrl}/api/applications/${created.id}`);
  assert.equal(byIdResponse.status, 200);
  assert.deepEqual(await byIdResponse.json(), created);

  const invalidId = await fetch(`${baseUrl}/api/applications/not-an-id`);
  assert.equal(invalidId.status, 400);
  const missingId = await fetch(`${baseUrl}/api/applications/999`);
  assert.equal(missingId.status, 404);

  const invalidUpdate = await fetch(`${baseUrl}/api/applications/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: '', status: 'Offer' }),
  });
  assert.equal(invalidUpdate.status, 400);

  const updatedResponse = await fetch(`${baseUrl}/api/applications/${created.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyName: 'Acme Labs', role: 'Engineer', status: 'Interviewing' }),
  });
  assert.equal(updatedResponse.status, 200);
  assert.deepEqual(await updatedResponse.json(), {
    id: created.id,
    companyName: 'Acme Labs',
    role: 'Engineer',
    status: 'Interviewing',
  });

  const malformedJson = await fetch(`${baseUrl}/api/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"companyName":',
  });
  assert.equal(malformedJson.status, 400);
  assert.match((await malformedJson.json()).error, /invalid JSON/i);

  const unknownRoute = await fetch(`${baseUrl}/api/unknown`);
  assert.equal(unknownRoute.status, 404);
  assert.match((await unknownRoute.json()).error, /Route not found/);

  const deleteResponse = await fetch(`${baseUrl}/api/applications/${created.id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteResponse.status, 204);
  const deletedLookup = await fetch(`${baseUrl}/api/applications/${created.id}`);
  assert.equal(deletedLookup.status, 404);
  const deleteMissing = await fetch(`${baseUrl}/api/applications/999`, {
    method: 'DELETE',
  });
  assert.equal(deleteMissing.status, 404);
});
