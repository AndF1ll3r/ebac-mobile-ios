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

test('Avança pelo teclado e confere o tamanho do campo protegido', async () => {
  const eventos = [];
  const driver = {isKeyboardShown:async()=>true,
    $:async q=>q.includes('Button') ? {isExisting:async()=>true,click:async()=>eventos.push('next')} :
    {addValue:async()=>eventos.push('digitou'),getAttribute:async()=>'•••••'}};
  const ui = tela(driver,true,'');
  await ui.digitar('confirmacao','teste');
  assert.deepEqual(eventos,['next','digitou']);
  await assert.rejects(ui.digitar('senha','incompleta'),/Quantidade/);
});

test('Bloqueia envio se a senha alterar o endereço de e-mail',async()=>{
  const email = {isDisplayed:async()=>true,setValue:async()=>{},getAttribute:async()=>'alterado'};
  const driver = {waitUntil:async f=>f(),$$:async()=>[email],isKeyboardShown:async()=>false,
    $:async()=>({click:async()=>{},addValue:async()=>{},getAttribute:async()=>'•••••'})};
  const ui = tela(driver,true,'');
  await ui.digitar('email','qa@example.org');
  await assert.rejects(ui.digitar('senha','teste'),/foco permaneceu/);
});

test('Envia o cadastro uma única vez pelo teclado ativo', async () => {
  const envios = [];
  const driver = {isKeyboardShown: async()=>true,keys:async k=>envios.push(k)};
  await tela(driver,true,'').tocar('criar');
  assert.deepEqual(envios,[['\n']]);
});

test('Abre Browse pelo atalho de pesquisa da Home',async()=>{
  let abriu = false;
  const driver = {waitUntil:async f=>assert.ok(await f()),$$:async q=>{
    assert.match(q,/ENDSWITH "Search Products"/);
    return [{isDisplayed:async()=>true,click:async()=>{abriu=true;}}];
  }};
  await tela(driver,true,'').tocar('browse');
  assert.ok(abriu);
});

test('Seleciona um cartão disponível, sem clicar no termo da caixa de pesquisa', async()=>{
  let selecionado;
  const card = {isDisplayed:async()=>true, getAttribute:async()=>'Camiseta, R$ 39',
    click:async()=>{selecionado=true;}};
  const driver = {waitUntil:async f=>assert.ok(await f()),$$:async q=>{
    assert.equal(q,'~productDetails');
    return [card];
  }};
  assert.equal(await tela(driver,true,'Jaqueta').selecionarCartao(),'Camiseta');
  assert.ok(selecionado);
});
