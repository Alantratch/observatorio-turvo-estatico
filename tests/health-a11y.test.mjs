import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';

// Scroll regions need a discoverable keyboard stop and accessible name even
// on browsers which do not focus overflowing containers automatically.
test('wide health tables have explicitly named, keyboard-focusable regions',()=>{
  const expected=new Set([
    'Estruturas de atendimento',
    'Hospitais e leitos cadastrados',
    'Série histórica de leitos',
    'Unidades de saúde de Turvo',
    'Comparação regional da rede de saúde',
  ]);
  for(const file of ['HealthPage.tsx','HealthComponents.tsx']){
    const source=ts.createSourceFile(file,readFileSync(new URL('../src/modules/health/'+file,import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
    function visit(node){
      if(ts.isJsxElement(node)){
        const attrs=new Map(node.openingElement.attributes.properties.filter(ts.isJsxAttribute).map(a=>[a.name.getText(source),a.initializer]));
        const label=attrs.get('aria-label');
        if(label&&ts.isStringLiteral(label)&&expected.has(label.text)){
          assert.equal(node.openingElement.tagName.getText(source),'div');
          assert.equal(attrs.get('className')?.text,'table-wrap');
          assert.equal(attrs.get('role')?.text,'region');
          assert.equal(attrs.get('tabIndex')?.getText(source),'{0}');
          assert.ok(node.children.some(child=>ts.isJsxElement(child)&&child.openingElement.tagName.getText(source)==='table'));
          expected.delete(label.text);
        }
      }
      ts.forEachChild(node,visit);
    }
    visit(source);
  }
  assert.deepEqual([...expected],[]);
});
