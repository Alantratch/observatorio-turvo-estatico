import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';

const code=ts.transpileModule(readFileSync(new URL('../src/lib/catalog-guide.ts',import.meta.url),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},
}).outputText;
const {filterPublicIndicators,themeDatasets}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const items=[
  {id:'a',title:'Matrículas na educação básica',module:'education',source:'Censo Escolar',agency:'INEP',reference:'2025',unit:'matrículas',status:'real'},
  {id:'b',title:'Saldo de vínculos no mês',module:'employment',source:'Novo CAGED',agency:'MTE',reference:'2026-08',unit:'vínculos',status:'real'},
  {id:'c',title:'Taxa em demonstração',module:'education',status:'mock'},
  {id:'d',title:'Escolas rurais',module:'education',status:'unavailable'},
];
test('a busca ignora acentos e encontra termos combinados de tema, fonte e ano',()=>{
  assert.deepEqual(filterPublicIndicators(items,'  EDUCACAO  matriculas 2025 ','all').map(x=>x.id),['a']);
  assert.deepEqual(filterPublicIndicators(items,'CAGED trabalho','all').map(x=>x.id),['b']);
});
test('o filtro mantém indisponíveis identificáveis sem misturar demonstrações',()=>{
  assert.deepEqual(filterPublicIndicators(items,'','education').map(x=>x.id),['a','d']);
  assert.deepEqual(filterPublicIndicators(items,'CAGED','education'),[]);
});
test('todos os módulos públicos têm um arquivo e uma ficha de metodologia, inclusive fora do catálogo resumido',()=>{
  assert.equal(themeDatasets.length,11);
  assert.ok(['finance','procurement','security'].every(id=>themeDatasets.some(x=>x.id===id)));
  for(const {id,file,method} of themeDatasets){
    assert.notEqual(id,'services');
    assert.ok(existsSync(new URL(`../public/data/${file}`,import.meta.url)),file);
    assert.ok(existsSync(new URL(`../docs/modulos/${method}.md`,import.meta.url)),method);
  }
});
