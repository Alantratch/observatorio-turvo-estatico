import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCollectionDate, formatReference, indicatorsCsv } from '../src/lib/data.ts';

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

test('exports safe semicolon CSV while preserving quoted labels and numeric values', () => {
  const csv = indicatorsCsv([{
    id: 'sample', module: 'economy', title: '=SUM(1;1)', source: 'Fonte; "IBGE"', agency: 'IBGE',
    reference: '202608', value: -4, unit: '%', status: 'real', series: [], collectedAt: null,
    municipalityCode: '4127965', url: 'https://example.gov.br', note: 'Sem ajuste de inflação',
  }]);
  assert.ok(csv.startsWith('\uFEFF"Indicador";"Fonte"'));
  assert.ok(csv.includes('"\'=SUM(1;1)"'));
  assert.ok(csv.includes('"Fonte; ""IBGE"""'));
  assert.ok(csv.includes('"-4"'));
});
