import { contaTeste } from './conta.js';
import { remote } from 'webdriverio';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { tela } from '../tela.js';
import { login, escolher, endereco, finalizar } from '../fluxo.js';

export function suite(ios) {
  test('Compra na Loja EBAC', async t => {
    const { APP, UDID, DEVICE } = process.env;
    const nova = process.env.CONTA_FICTICIA === 'true';
    let { EMAIL, SENHA, PRODUTO } = process.env;
    const cloud = ios && APP?.startsWith('bs://');
    const { BROWSERSTACK_USERNAME: user, BROWSERSTACK_ACCESS_KEY: key } = process.env;
    if (cloud && (!user || !key)) throw Error('Configure o usuário e a chave do BrowserStack.');
    if (!APP || (!cloud && !existsSync(APP)) || (!nova && (!EMAIL || !SENHA)))
      throw Error('Informe APP, EMAIL e SENHA da conta de teste.');
    if (nova) {
      const conta = await contaTeste();
      EMAIL = conta.email;
      SENHA = conta.senha;
      PRODUTO ||= conta.produto;
    }
    PRODUTO ||= 'Ingrid Running Jacket';
    if (!PRODUTO.trim() || PRODUTO.includes('"')) throw Error('Nome de produto inválido.');
    const driver = await remote({
      ...(cloud
        ? { user, key, hostname: 'hub-cloud.browserstack.com', protocol: 'https', port: 443, path: '/wd/hub' }
        : { hostname: '127.0.0.1', port: 4723, path: '/' }),
      logLevel: 'silent',
      connectionRetryCount: 0,
      connectionRetryTimeout: 1200000,
      capabilities: {
        platformName: ios ? 'iOS' : 'Android',
        'appium:automationName': ios ? 'XCUITest' : 'UiAutomator2',
        ...(ios && !cloud ? {'appium:simulatorStartupTimeout': 480000, 'appium:wdaLaunchTimeout': 360000, 'appium:wdaConnectionTimeout': 360000, 'appium:showXcodeLog': true} : {}),
        'appium:deviceName': DEVICE || (ios ? 'iPhone 15' : 'Android'),
        'appium:app': cloud ? APP : resolve(APP),
        ...(cloud ? {'bstack:options': {sessionName: 'Compra EBAC iOS', video: true}} : {}),
        'appium:noReset': false,
        ...(!cloud && UDID ? {'appium:udid': UDID} : {}),
        ...(cloud ? {} : ios ? {'appium:connectHardwareKeyboard': true} :
          {'appium:settings[disableIdLocatorAutocompletion]': true})
      }
    });
    t.after(async () => { await driver.deleteSession(); });
    const ui = tela(driver, ios, PRODUTO);
    const passos = [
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
  });
}
