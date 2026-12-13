import { test } from 'node:test';
import assert from 'node:assert/strict';
import { login, escolher, endereco, finalizar } from '../fluxo.js';

function simular(estado, item='Jaqueta') {
  const log = [];
  const registrar = async nome => {log.push(nome);};
  return {log, ver: registrar, tocar: registrar, digitar: registrar,
    texto: async () => item, primeiro: async () => estado};
}
for (const estado of ['salvo','novo']) {
  test('Fluxo simulado com endereço '+estado, async () => {
    const ui = simular(estado);
    await login(ui, {email:'teste@example.org',senha:'ficticia'});
    await escolher(ui,'Jaqueta');
    await endereco(ui);
    await finalizar(ui);
    assert.deepEqual(ui.log, ['perfil','email','senha','login','inicio','browse','busca',
      'produto','adicionar','nomeDetalhe','adicionar',
      ...(estado==='novo'?['novo','nome','celular','rua','cidade','estado','cep','salvar']:[]),
      'salvo','pagamento','dinheiro','dinheiro','checkout','sucesso','voltar']);
  });
}
test('Rejeita produto incorreto', async () => {
  await assert.rejects(escolher(simular('salvo','Blusa'),'Jaqueta'), /Produto incorreto/);
});
test('Exige confirmação após o checkout', async () => {
  const ui = simular('salvo');
  ui.ver = async chave => {if (chave==='sucesso') throw Error('Sem confirmação');};
  await assert.rejects(finalizar(ui), /Sem confirmação/);
});
