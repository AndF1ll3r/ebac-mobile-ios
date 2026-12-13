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

test('Usa identificador ou placeholder quando o iOS oculta o tipo seguro', async () => {
  const consultas = [];
  const driver = {waitUntil: async f => assert.ok(await f()), $$: async xpath => {
    consultas.push(xpath);
    return [{isDisplayed: async()=>true}];
  }};
  const ui = tela(driver, true, '');
  await ui.ver('senha');
  await ui.ver('confirmacao');
  assert.match(consultas[0],/@name="password"/);
  assert.match(consultas[0],/@name="Password"/);
  assert.match(consultas[1],/@name="repassword"/);
  assert.match(consultas[1],/@value="Re-enter Password"/);
});

test('Preenche campo protegido encoberto pelo teclado no iOS', async () => {
  let gravado = false;
  const driver = {getPageSource:async()=>'<XCUIElementTypeSecureTextField/>',
    isKeyboardShown:async()=>true,
    $$:async()=>[{isDisplayed:async()=>false,setValue:async()=>{gravado=true;}}]};
  await tela(driver,true,'').digitar('confirmacao','teste');
  assert.ok(gravado);
});

test('Envia o cadastro uma única vez pelo teclado ativo', async () => {
  const envios = [];
  const driver = {isKeyboardShown: async()=>true,keys:async k=>envios.push(k)};
  await tela(driver,true,'').tocar('criar');
  assert.deepEqual(envios,[['\n']]);
});
