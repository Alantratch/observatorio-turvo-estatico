import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {test} from 'node:test';
const src=new URL('../src/',import.meta.url).pathname;
const get=p=>readFileSync(join(src,p),'utf8');
test('a UI inteira usa Public Sans local e uma única pilha de fontes',()=>{
 assert.match(get('main.tsx'),/import ['"]\.\/typography\.css['"]/);
 assert.match(get('typography.css'),/font-family:\s*['"]Public Sans Variable['"]/);
 assert.match(get('typography.css'),/url\(['"]?@fontsource-variable\/public-sans\/files\/public-sans-latin-wght-normal\.woff2/);
 const css=readdirSync(src,{recursive:true}).filter(x=>x.endsWith('.css')).map(get).join('\n');
 assert.doesNotMatch(css,/font(?:-family)?:[^;}]+\b(?:Manrope|Georgia|SF Pro Display|Inter)\b/i);
});
test('tabelas têm algarismos tabulares e texto de pelo menos 14px',()=>{
 assert.match(get('typography.css'),/font-variant-numeric:\s*tabular-nums/);
 assert.match(get('typography.css'),/font-size:\s*max\(14px,/);
});
