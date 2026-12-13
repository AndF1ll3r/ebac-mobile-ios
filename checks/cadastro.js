import test from 'node:test';
import assert from 'node:assert/strict';
import { cadastrar, contaTeste } from '../ci/cadastro.js';

test('Gera dados descartáveis e distintos', () => {
  const a = contaTeste(), b = contaTeste();
  assert.match(a.email, /^qa[a-f0-9]+@example\.org$/);
  assert.notEqual(a.email,b.email);
  assert.notEqual(a.senha,b.senha);
});

test('Repete a senha, envia uma vez e exige a Home', async () => {
  const passos = [], dados = {};
  const registrar = async nome => { passos.push(nome); };
  await cadastrar({ tocar:registrar, ver:registrar,
    digitar: async (nome, valor) => { dados[nome]=valor; passos.push(nome); }
  });
  assert.deepEqual(passos,['perfil','cadastro','primeiroNome','sobrenome','telefone',
    'email','senha','confirmacao','criar','inicio']);
  assert.ok(dados.senha && dados.senha === dados.confirmacao);
});

test('Falha se a loja não retornar à Home', async () => {
  await assert.rejects(cadastrar({tocar:async()=>{},digitar:async()=>{},
    ver:async()=>{throw Error('Cadastro sem confirmação');}
  }),/sem confirmação/);
});
