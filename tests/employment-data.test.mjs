import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const code=ts.transpileModule(readFileSync(new URL('../src/modules/employment/data.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {loadEmployment,narratives,comparisonRows,integer,signed,money,period}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const official=JSON.parse(readFileSync(new URL('../public/data/employment.json',import.meta.url),'utf8'));
const formatNumber = value => new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2}).format(value);
const formatBalance = value => `${value > 0 ? '+' : ''}${formatNumber(value)}`;
const formatMonth = value => new Intl.DateTimeFormat('pt-BR', {
 month: 'long', year: 'numeric', timeZone: 'UTC',
}).format(new Date(`${value}-01T00:00:00Z`));

test('narratives use exact municipal flows and annual stock with independent references',()=>{
 const text=narratives(official);
 const {caged,rais}=official;
 const last=caged.monthly.at(-1);
 const accumulated=caged.yearToDate;
 const largest=[...rais.sectors].reverse().sort((a,b)=>b.stock-a.stock).at(0);
 assert.equal(last.period,caged.latestReference);
 assert.equal(last.balance,last.admissions-last.dismissals);
 assert.ok(text.monthly.includes(formatMonth(last.period)));
 assert.ok(text.monthly.includes(`${formatNumber(last.admissions)} admissões e ${formatNumber(last.dismissals)} desligamentos`));
 assert.ok(text.monthly.includes(`saldo de ${formatBalance(last.balance)} vínculos`));
 assert.ok(text.year.includes(`De ${formatMonth(accumulated.from)} a ${formatMonth(accumulated.to)}`));
 assert.ok(text.year.includes(`${formatBalance(accumulated.balance)} vínculos`));
 assert.ok(text.rais.includes(`RAIS ${rais.reference}`));
 assert.ok(text.rais.includes(`${formatNumber(rais.stock.value)} vínculos formais ativos`));
 assert.ok(text.sector.includes(`${largest.label} apresentou o maior estoque: ${formatNumber(largest.stock)} vínculos (${formatNumber(largest.share)}%)`));
 assert.doesNotMatch(Object.values(text).join(' '),/por causa|devido|Prefeitura|taxa de emprego|pessoas empregadas/);
});
test('monthly narrative renders a new competence with a negative balance',()=>{
 const sample=structuredClone(official);
 sample.caged.monthly=[{period:'2026-10',admissions:74,dismissals:113,balance:-39}];
 sample.caged.latestReference='2026-10';
 assert.match(narratives(sample).monthly,/outubro de 2026.*74 admissões.*113 desligamentos.*-39 vínculos/);
});
test('signed balances only: quantities and wages do not get a plus sign',()=>{
 assert.equal(signed(23),'+23');assert.equal(signed(-5),'-5');assert.equal(signed(0),'0');assert.equal(signed(null),'—');
 assert.equal(integer(2763),'2.763');assert.doesNotMatch(integer(116),/\+/);assert.match(money(2262.67),/2\.262,67/);
 assert.equal(period('2026-08'),'agosto de 2026');assert.equal(period('2025'),'2025');assert.equal(period(null),'Não disponível');assert.equal(period('Não disponível'),'Não disponível');
});
test('comparison covers the four peers with exactly matched years, months and methods',()=>{
 const rows=comparisonRows(official);assert.equal(rows.length,4);assert.ok(rows.every(r=>r.rais&&r.caged&&r.ytd));
 for(const row of rows){
  const source=official.comparisons[row.municipality.code];
  assert.ok(source);
  assert.equal(row.last.period,official.caged.latestReference);
  assert.deepEqual(row.last,source.caged.monthly.at(-1));
  assert.deepEqual(row.ytd,source.caged.yearToDate);
  assert.equal(row.rais.reference,official.rais.reference);
  assert.deepEqual(row.rais.stock,source.rais.stock);
 }
});
test('different RAIS year/unit/method is hidden independently of CAGED',()=>{
 for(const mismatch of ['reference','unit','methodology']){
  const d=structuredClone(official),peer=d.comparisons['4109401'];
  if(mismatch==='unit')peer.rais.stock.unit='pessoas';else peer.rais[mismatch]='another';
  const row=comparisonRows(d).find(r=>r.municipality.code==='4109401');assert.equal(row.rais,null);assert.ok(row.caged);
 }
});
test('different CAGED competence, revision cutoff, unit or method is not comparable',()=>{
 for(const key of ['latestReference','adjustedThrough','unit','methodology']){
  const d=structuredClone(official);d.comparisons['4109401'].caged[key]='different';
  const r=comparisonRows(d).find(r=>r.municipality.code==='4109401');assert.equal(r.caged,null);assert.ok(r.rais);
 }
});
test('YTD requires the same January-to-latest interval',()=>{
 const d=structuredClone(official);d.comparisons['4109401'].caged.yearToDate.from='2026-02';
 const r=comparisonRows(d).find(r=>r.municipality.code==='4109401');assert.equal(r.ytd,null);assert.ok(r.last);
});
test('incompatible remuneration concept is not shown in comparison',()=>{
 const d=structuredClone(official);d.comparisons['4109401'].rais.remuneration.unit='R$ reais deflacionados';
 const r=comparisonRows(d).find(r=>r.municipality.code==='4109401');assert.ok(r.rais);assert.equal(r.remuneration,null);
});
test('narratives show unavailable data and never invented zero',()=>{
 const d=structuredClone(official);d.rais={status:'unavailable'};d.caged={status:'unavailable',monthly:[]};
 assert.match(narratives(d).monthly,/sem coleta/);assert.match(narratives(d).rais,/sem coleta/);assert.match(narratives(d).year,/indisponível/);
});
test('frontend loads one static snapshot with abort signal',async t=>{
 t.mock.method(globalThis,'fetch',async(url,options)=>{assert.equal(url,'/data/employment.json');assert.ok(options.signal instanceof AbortSignal);return new Response(JSON.stringify(official));});
 assert.deepEqual(await loadEmployment(new AbortController().signal),official);
});
test('404 is a recoverable error',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response('',{status:404}));await assert.rejects(loadEmployment(),/não está disponível/);
});
test('bad schema, municipality, stock sum and monthly balance reject rendering',async t=>{
 let d;t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify(d)));
 for(const kind of ['schema','territory','stock','balance']){
  d=structuredClone(official);
  if(kind==='schema')d.schemaVersion=2;else if(kind==='territory')d.municipality.code='4218806';else if(kind==='stock')d.rais.stock.value++;else d.caged.monthly.at(-1).balance++;
  await assert.rejects(loadEmployment(),/incompatível/);
 }
});
