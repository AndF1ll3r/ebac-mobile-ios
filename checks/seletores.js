import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tela } from '../tela.js';

test('iOS usa accessibility id e identifica o endereço sem índices', async () => {
  const usados = [];
  const ui = tela({
    waitUntil: async fn => assert.ok(await fn()),
    $: alvo => {
      usados.push(alvo);
      return {isDisplayed: async () => true};
    }
  }, true, 'Jaqueta');
  for (const chave of ['login','produto','adicionar','checkout','nome','cep'])
    await ui.ver(chave);
  assert.deepEqual(usados, [
    '~btnLogin','~Jaqueta','~addToCart','~completeCheckout',
    '-ios predicate string:value == "Enter your name"',
    '-ios predicate string:value == "ZipCode"'
  ]);
});
