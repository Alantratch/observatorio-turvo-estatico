import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';

const code = ts.transpileModule(
  readFileSync(new URL('../src/lib/overview.ts', import.meta.url), 'utf8'),
  {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}},
).outputText;
const {overviewHighlights} = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

test('Turvo em foco abre com o Salto e traz agricultura e educação, nessa ordem', () => {
  assert.deepEqual((overviewHighlights ?? []).map(({id, headline}) => [id, headline]), [
    ['salto', '196 m de queda d’água'],
    ['erva-mate', 'R$ 31,7 milhões em erva-mate'],
    ['alfabetizacao', 'Selo Ouro na alfabetização'],
  ]);
});

test('destaques têm fontes oficiais distintas do acesso aos módulos', () => {
  assert.deepEqual(overviewHighlights.map(card => new URL(card.sourceUrl).hostname),
    ['www.iat.pr.gov.br', 'www.ibge.gov.br', 'www.turvo.pr.gov.br']);
  assert.deepEqual(overviewHighlights.map(card => card.href),
    ['#environment', '#agriculture', '#education']);
  assert.match(overviewHighlights[0].description, /Turvo, Guarapuava e Prudentópolis/);
  assert.equal(overviewHighlights[1].reference, 'Dados de 2025');
  assert.equal(overviewHighlights[2].reference, 'Edição 2025 · Entregue em 2026');
});
