import { cadastrar } from '../ci/cadastro.js';
import { remote } from 'webdriverio';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tela } from '../tela.js';
import { login, escolher, endereco, finalizar } from '../fluxo.js';

import { opcoes, encerrar } from '../ci/browserstack.js';

export function suite(ios) {
  test('Compra na Loja EBAC', async t => {
    const { APP, EMAIL, SENHA, UDID, DEVICE, PRODUTO = 'Ingrid Running Jacket' } = process.env;
    const nuvem = ios && process.env.FARM === 'browserstack';
    const cadastro = process.env.CADASTRO === '1';
    if (!APP || (!nuvem && !existsSync(APP)) || (!cadastro && (!EMAIL || !SENHA)))
      throw Error('Informe APP (caminho local), EMAIL e SENHA da conta de teste.');
    if (!PRODUTO.trim() || PRODUTO.includes('"')) throw Error('Nome de produto inválido.');
    const driver = await remote(nuvem ? opcoes(process.env) : {
      hostname: '127.0.0.1', port: 4723, path: '/', logLevel: 'silent',
      connectionRetryCount: 0,
      capabilities: {
        platformName: ios ? 'iOS' : 'Android',
        'appium:automationName': ios ? 'XCUITest' : 'UiAutomator2',
        'appium:deviceName': DEVICE || (ios ? 'iPhone 15' : 'Android'),
        'appium:app': resolve(APP),
        'appium:noReset': false,
        ...(UDID ? {'appium:udid': UDID} : {}),
        ...(ios ? {'appium:connectHardwareKeyboard': true} :
          {'appium:settings[disableIdLocatorAutocompletion]': true})
      }
    });
    let aprovado = false;
    t.after(() => nuvem ? encerrar(driver, aprovado) : driver.deleteSession());
    const ui = tela(driver, ios, PRODUTO);
    const passos = [
      cadastro ? ['Cadastro e login automático', () => cadastrar(ui)] :
      ['Login e retorno à Home', () => login(ui, {email: EMAIL, senha: SENHA})],
      ['Browse, detalhe e carrinho', () => escolher(ui, PRODUTO)],
      ['Endereço e pagamento', () => endereco(ui)],
      ['Checkout e confirmação', () => finalizar(ui)]
    ];
    let ok = true;
    for (const [nome, executar] of passos) {
      await t.test(nome, {skip: !ok}, async () => {
        ok = false;
        await executar();
        ok = true;
      });
    }
    aprovado = ok;
  });
}
