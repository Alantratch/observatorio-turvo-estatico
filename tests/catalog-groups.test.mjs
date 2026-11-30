import assert from 'node:assert/strict';
import test from 'node:test';
import { modules, navigationGroups, themeGroups } from '../src/modules/catalog.ts';

test('navigation groups include every module once and retain the overview entry', () => {
  const grouped = navigationGroups.flatMap(group => group.modules);
  assert.equal(new Set(grouped).size, grouped.length);
  assert.deepEqual(new Set(grouped), new Set(modules.map(([id]) => id)));
  assert.deepEqual(navigationGroups.map(group => group.title), themeGroups.map(group => group.title));
  assert.equal(navigationGroups[0].modules[0], 'overview');
});
