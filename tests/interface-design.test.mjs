import {readdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {join} from 'node:path';

const root = new URL('../src/',import.meta.url).pathname;
const modules = ['agriculture/AgriculturePage','economy/EconomyPage','education/EducationPage',
 'employment/EmploymentPage','environment/EnvironmentPage','health/HealthPage','population/PopulationPage'];

test('os sete módulos com navegação de seções usam o controle compartilhado',()=>{
 const files = modules.map(name=>readFileSync(join(root,'modules',name+'.tsx'),'utf8'));
 for(const [i,source] of files.entries()) {
  assert.match(source,/<ModuleSectionNav /,modules[i]);
  assert.doesNotMatch(source,/<nav className="(?:eco-jump|agri-jump|emp-jump|pop-jump|env-nav|edu-nav|health-nav)"/,modules[i]);
 }
});

test('a interface não usa as cores amarelas antigas nos avisos e painéis',()=>{
 const css = readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.css'))
  .map(p=>readFileSync(join(root,p),'utf8')).join('\n').toLowerCase();
 assert.doesNotMatch(css,/#(?:eadfbe|fbf7eb|705d32|e4dfca|faf8f0|f5f4ec|e8e2cb|fff3df)\b/);
});

test('menu lateral fechado é invisível para o teclado somente na largura móvel',()=>{
 const css=readFileSync(join(root,'style.css'),'utf8');
 const mobile=css.split('@media (max-width: 760px) {')[1]?.split('@media')[0];
 assert.ok(mobile,'regras da navegação móvel');
 assert.match(mobile,/\.sidebar\s*\{[^}]*\bdisplay:\s*none\b/);
 assert.match(mobile,/\.sidebar\.open\s*\{[^}]*\bdisplay:\s*flex\b/);
 assert.doesNotMatch(css.split('@media (max-width: 760px) {')[0],/\.sidebar\s*\{[^}]*\bdisplay:\s*none\b/);
});

test('o atalho de conteúdo usa foco programático sem virar uma rota',()=>{
 const app=readFileSync(join(root,'App.tsx'),'utf8');
 assert.match(app,/className="skip" href="#content" onClick=\{jumpToContent\}/);
 assert.match(app,/<main ref=\{mainContent\} id="content" tabIndex=\{-1\}/);
 const handler=app.split('const jumpToContent=')[1]?.split('const handleMenuKeys=')[0];
 assert.match(handler,/event\.preventDefault\(\)/);
 assert.match(handler,/mainContent\.current\?\.focus\(/);
});

test('o gráfico de leitos apenas visual não instala navegação por teclado',()=>{
 const page=readFileSync(join(root,'modules/health/HealthComponents.tsx'),'utf8');
 const beds=page.split('export function BedHistory')[1]?.split('export function Comparison')[0];
 assert.match(beds,/className="health-chart" aria-hidden="true"/);
 assert.match(beds,/<LineChart accessibilityLayer=\{false\}/);
 assert.match(beds,/<details><summary>Ver série de leitos em tabela acessível/);
});
