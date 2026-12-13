import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tela} from '../tela.js';

test('Home iOS aceita nome composto terminado em Search Products', async () => {
  const el = {isDisplayed: async () => true};
  const driver = {waitUntil: async f=>assert.ok(await f()), $$: async selector=>{
    assert.match(selector,/name ENDSWITH "Search Products"/);
    return [el];
  }};
  assert.equal(await tela(driver,true,'').ver('inicio'),el);
});
test('O diagnóstico de login não expõe dados da tela',async()=>{
  const d = {waitUntil:async()=>{throw Error('timeout')},
    getPageSource:async()=>'<Text label="Invalid credentials teste@example.org"/>'};
  await assert.rejects(tela(d,true,'').ver('inicio'),{message:'Conta ou senha recusada pelo aplicativo'});
});
