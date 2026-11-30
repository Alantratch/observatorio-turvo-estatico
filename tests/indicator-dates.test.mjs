import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCollectionDate, formatReference } from '../src/lib/data.ts';

test('normalizes supported reference formats and preserves unknown values', () => {
  assert.equal(formatReference('202608'), 'ago/2026');
  assert.equal(formatReference('2026-08'), 'ago/2026');
  assert.equal(formatReference('2026-08-07'), '07/08/2026');
  assert.equal(formatReference('2026'), '2026');
  assert.equal(formatReference('2026-13'), '2026-13');
  assert.equal(formatReference('2026-02-31'), '2026-02-31');
});

test('shows collection date separately from reference period', () => {
  assert.equal(formatCollectionDate('2026-11-30T17:24:24.556Z'), '30/11/2026');
  assert.equal(formatCollectionDate(null), 'Não coletado');
});
