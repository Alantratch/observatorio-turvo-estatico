import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';

const path = new URL('../src/lib/municipality-theme.ts',import.meta.url);
const code = ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {municipalityColor,municipalityRow} = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);

test('a paleta compartilhada registra os seis tons da imagem de referência',()=>{
 const css=readFileSync(new URL('../src/sapphire.css',import.meta.url),'utf8').toLowerCase();
 for(const hex of ['091747','0d2c8e','1746a2','3b82f6','7db2ff','e6f0ff']) assert.ok(css.includes('#'+hex),hex);
});

test('Turvo/PR recebe o destaque pelo código IBGE, sem depender da posição do município',()=>{
 const peers=['4109401','4127965','4113254','4119608'];
 assert.deepEqual(peers.map(municipalityColor),[
  'var(--chart-peer)','var(--chart-turvo)','var(--chart-peer)','var(--chart-peer)',
 ]);
 assert.equal(municipalityRow('4127965'),'municipality-turvo');
 assert.equal(municipalityRow('4218806'),undefined);
 assert.equal(municipalityRow('Turvo'),undefined);
});
