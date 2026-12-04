import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';

const code = ts.transpileModule(
  readFileSync(new URL('../src/lib/overview.ts', import.meta.url), 'utf8'),
  {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}},
).outputText;
const {overviewAnswers} = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

function indicator(id, module, value, reference, extras = {}) {
  return {
    id, module, value, reference, municipalityCode: '4127965', status: 'real',
    agency: 'Fonte oficial', collectedAt: '2026-11-01T12:00:00Z', ...extras,
  };
}

function dataset(indicators = [], moduleStatus = {}) {
  return {municipality: {code: '4127965'}, indicators, moduleStatus};
}

test('a capa usa os dados oficiais de Turvo e mantém o atalho para o módulo Saúde', () => {
  const cards = overviewAnswers(dataset([
    indicator('caged-balance', 'employment', 23, '2026-08', {municipalityCode: '4109401'}),
    indicator('caged-balance', 'employment', -39, '2026-10'),
    indicator('basic-education-enrolments', 'education', 3230, '2025'),
    indicator('health-establishments', 'health', 31, '2026-10-07'),
  ]));
  assert.deepEqual(cards.map(card => [card.href, card.indicator?.reference]), [
    ['#employment', '2026-10'], ['#education', '2025'], ['#health', '2026-10-07'],
  ]);
  assert.match(cards[0].answer, /perdeu 39 vínculos formais/);
  assert.match(cards[1].answer, /3\.230 matrículas/);
  assert.match(cards[2].answer, /31 estabelecimentos de saúde ativos/);
});

test('o saldo é descrito corretamente quando positivo, negativo ou zero', () => {
  for (const [value, expected] of [[1, /ganhou 1 vínculo formal/], [-1, /perdeu 1 vínculo formal/], [0, /Saldo zero/]]) {
    const [card] = overviewAnswers(dataset([indicator('caged-balance', 'employment', value, '2026-10')]));
    assert.match(card.answer, expected);
  }
});

test('dados indisponíveis ou simulados não viram números na capa', () => {
  const cards = overviewAnswers(dataset([
    indicator('caged-balance', 'employment', 999, '2026-10', {status: 'mock'}),
    indicator('basic-education-enrolments', 'education', null, '2025'),
    indicator('health-establishments', 'health', 600, '2026-10-07', {status: 'unavailable'}),
  ]));
  assert.ok(cards.every(card => card.indicator === undefined));
  assert.match(cards[0].answer, /Sem saldo mensal validado/);
  assert.equal(cards[2].href, '#health');
});

test('a competência e a data de coleta do indicador não são substituídas pela tentativa do módulo', () => {
  const status = {status:'available', lastCollectedAt:'2026-12-01T12:00:00Z', lastAttemptedAt:'2026-12-04T12:00:00Z', collectionFailed:true};
  const [card] = overviewAnswers(dataset([indicator('caged-balance', 'employment', 23, '2026-08')], {employment:status}));
  assert.equal(card.indicator.reference, '2026-08');
  assert.equal(card.indicator.collectedAt, '2026-11-01T12:00:00Z');
  assert.equal(card.status.lastAttemptedAt, '2026-12-04T12:00:00Z');
  assert.equal(card.status.collectionFailed, true);
});
