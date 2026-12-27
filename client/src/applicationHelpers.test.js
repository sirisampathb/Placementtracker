import assert from 'node:assert/strict';
import test from 'node:test';
import { filterApplications, validateCompanyName } from './applicationHelpers.js';

const applications = [
  { companyName: 'Northstar Labs', role: 'Frontend Engineer', status: 'Applied' },
  { companyName: 'Acme', role: 'Backend Engineer', status: 'Interview' },
  { companyName: 'Other', role: 'Designer', status: 'Applied' },
];

test('requires a non-whitespace company name', () => {
  assert.equal(validateCompanyName('  '), 'Company name is required.');
  assert.equal(validateCompanyName('Acme'), '');
});

test('searches company and role case-insensitively and combines queries', () => {
  assert.deepEqual(filterApplications(applications, { companyName: 'NORTH' }), [applications[0]]);
  assert.deepEqual(filterApplications(applications, { role: 'engineer' }), [
    applications[0],
    applications[1],
  ]);
  assert.deepEqual(
    filterApplications(applications, { companyName: 'north', role: 'frontend' }),
    [applications[0]],
  );
});

test('filters by status and returns all records when filters are clear', () => {
  assert.deepEqual(filterApplications(applications, { status: 'Applied' }), [
    applications[0],
    applications[2],
  ]);
  assert.deepEqual(filterApplications(applications), applications);
});
