import { writeFileSync } from 'node:fs';

export function opcoes(env) {
  const { BROWSERSTACK_USERNAME: user, BROWSERSTACK_ACCESS_KEY: key, APP } = env;
  if (!user || !key || !/^bs:\/\/[a-zA-Z0-9._-]+$/.test(APP || ''))
    throw Error('Configure o acesso ao BrowserStack e a URL bs:// do aplicativo.');
  return {
    user, key, protocol: 'https', hostname: 'hub-cloud.browserstack.com',
    path: '/wd/hub', port: 443, logLevel: 'silent', connectionRetryCount: 0,
    connectionRetryTimeout: 180000,
    capabilities: {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': env.DEVICE || 'iPhone 15',
      'appium:platformVersion': env.IOS_VERSION || '17',
      'appium:app': APP,
      'bstack:options': {
        projectName: 'Loja EBAC', sessionName: 'Compra completa',
        buildName: 'ci-' + env.GITHUB_RUN_ID + '-' + env.GITHUB_RUN_ATTEMPT,
        video: true, networkLogs: false, debug: false, maskCommands: 'setValues'
      }
    }
  };
}

export async function encerrar(driver, aprovado) {
  try {
    writeFileSync('sessao.txt', driver.sessionId, {mode: 0o600});
    const command = {action:'setSessionStatus', arguments:{
      status: aprovado ? 'passed' : 'failed',
      reason: aprovado ? 'Pedido confirmado' : 'Fluxo incompleto'
    }};
    await driver.execute('browserstack_executor: ' + JSON.stringify(command));
  } finally {
    await driver.deleteSession();
  }
}
