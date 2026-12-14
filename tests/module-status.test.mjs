import assert from 'node:assert/strict';
import test from 'node:test';
import { buildModuleStatuses, moduleSnapshots, summarizeModule } from '../scripts/build-module-status.mjs';

test('uses the most recent validated collection date and keeps availability after a failed refresh', () => {
  assert.deepEqual(summarizeModule({
    collectedAt: '2026-10-01T12:00:00Z',
    collection: { lastSuccessAt: '2026-10-02T12:00:00Z', attemptedAt: '2026-10-04T12:00:00Z', failures: ['timeout'] },
    sources: [{ collectedAt: '2026-10-03T12:00:00Z' }],
  }), { status: 'available', lastCollectedAt: '2026-10-03T12:00:00Z', lastAttemptedAt: '2026-10-04T12:00:00Z', collectionFailed: true });
});

test('marks a module without valid collection data as under construction', () => {
  assert.deepEqual(summarizeModule({ summary: {}, collection: { attemptedAt: 'invalid' }, sources: [{ collectedAt: 'invalid' }] }), {
    status: 'building', lastCollectedAt: null, lastAttemptedAt: null, collectionFailed: false,
  });
});

test('reports dates only for modules with a published snapshot', () => {
  const statuses = buildModuleStatuses(new URL('../public/data/', import.meta.url).pathname);
  assert.equal(Object.keys(statuses).length, 11);
  for (const id of Object.keys(moduleSnapshots)) {
    if (id === 'procurement' || id === 'security') {
      assert.equal(statuses[id].status, 'building', id);
      assert.equal(statuses[id].lastCollectedAt, null, id);
      continue;
    }
    assert.equal(statuses[id].status, 'available', id);
    assert.ok(statuses[id].lastCollectedAt, id);
  }
});
