export function tela(driver, ios, produto) {
  const campos = {
    cadastro: ['signUp','Sign up','Sign Up'], criar: ['create','Create'],
    primeiroNome: ['firstName','First Name'], sobrenome: ['lastName','Last Name'],
    telefone: ['phone','Phone Number'], confirmacao: ['repassword','Re-enter Password'],
    perfil: ['tab-Account','tab-profile','Profile'],
    email: ['email','Email'], senha: ['password','Password'],
    login: ['btnLogin','Login'], inicio: ['search-products','Search Products'],
    browse: ['tab-Browse','tab-Search','Browse'], busca: ['searchInput','Search Product'],
    adicionar: ['addToCart','Add To Cart'], item: ['productName'],
    salvo: ['addressName','change','Change'], novo: ['addNewAddress','Add New Address'],
    salvar: ['save','Save'], pagamento: ['selectAddressOrContinueToPayment','Continue to payment'],
    dinheiro: ['option-1','Cash on Delivery'], checkout: ['completeCheckout','Checkout'],
    sucesso: ['transactionSuccessfulImage','Order Success'], voltar: ['goBackHome','Go Back Home']
  };
  const atributos = ios ? ['name','label','value'] : ['resource-id','text','content-desc','hint'];
  function seletor(chave) {
    if (ios && chave === 'inicio') {
      return '-ios predicate string:name ENDSWITH "Search Products" OR label ENDSWITH "Search Products" OR name == "search-products" OR name == "see-all-new"';
    }
    if (['produto','nomeDetalhe'].includes(chave)) {
      return '//*[' + atributos.map(a => 'contains(@'+a+','+JSON.stringify(produto)+')').join(' or ') + ']';
    }
    const pos = ['nome','celular','rua','cidade','estado','cep'].indexOf(chave);
    if (pos >= 0) return ios
      ? '(//XCUIElementTypeTextField | //XCUIElementTypeTextView)['+(pos+1)+']'
      : '(//android.widget.EditText)['+(pos+1)+']';
    const porNome = '//*[' + campos[chave].flatMap(v => atributos.map(a => '@'+a+'="'+v+'"')).join(' or ') + ']';
    if (ios && ['senha','confirmacao'].includes(chave)) {
      const indice = chave === 'senha' ? 1 : 2;
      return porNome + ' | (//XCUIElementTypeSecureTextField)[' + indice + ']' +
        ' | (//XCUIElementTypeTextField | //XCUIElementTypeSecureTextField)[' + (indice + 4) + ']';
    }
    return porNome;
  }
  async function localizar(chaves) {
    let encontrado;
    await driver.waitUntil(async () => {
      for (const chave of chaves) {
        for (const el of await driver.$$(seletor(chave))) {
          if (await el.isDisplayed()) {
            encontrado = {el, chave};
            return true;
          }
        }
      }
      return false;
    }, {timeout: 20000, interval: 400, timeoutMsg: 'Tela esperada: '+chaves.join(' ou ')});
    return encontrado;
  }
  const ver = async chave => {
    try {
      return (await localizar([chave])).el;
    } catch (err) {
      if (chave !== 'inicio') throw err;
      // Classifica apenas avisos conhecidos. Nunca imprima XML ou dados da conta.
      const xml = await driver.getPageSource();
      const avisos = [
        [/do not match/i, 'A confirmação da senha divergiu'],
        [/please enter (firstName|lastName)/i, 'Nome incompleto'],
        [/already exists|already registered/i, 'Cadastro já existente'],
        [/enter a valid email|please enter an email/i, 'Verifique o e-mail digitado'],
        [/please enter password/i, 'Senha ausente no formulário'],
        [/unable to login|network error/i, 'Falha de comunicação ou login indisponível'],
        [/invalid credentials|incorrect password|wrong password|user not found|invalid password|incorrect email|invalid email|not registered|does not exist|inválid|incorret|não encontrad/i, 'Conta ou senha recusada pelo aplicativo'],
        [/repassword|Re-enter Password/i, 'O aplicativo permaneceu no cadastro'],
        [/btnLogin|Login to your account/i, 'O aplicativo permaneceu na tela de login']
      ];
      for (const [padrao, mensagem] of avisos) {
        if (padrao.test(xml)) throw Error(mensagem);
      }
      throw err;
    }
  };
  return {
    ver, primeiro: async chaves => (await localizar(chaves)).chave,
    texto: async chave => (await ver(chave)).getText(),
    async tocar(chave) {
      if (ios && chave === 'criar' && await driver.isKeyboardShown()) {
        // onSubmitEditing de repassword chama a mesma rotina de Create.
        await driver.keys(['\n']);
        return;
      }
      if (ios && chave === 'login' && await driver.isKeyboardShown()) {
        const titulo = await driver.$('~pageTitle');
        if (await titulo.isExisting()) await titulo.click();
      }
      await (await ver(chave)).click();
    },
    async digitar(chave, valor) {
      if (ios && ['senha','confirmacao'].includes(chave)) {
        const xml = await driver.getPageSource();
        const inputs = xml.match(/<XCUIElementType(?:Secure)?TextField\b/g) || [];
        const seguros = xml.match(/<XCUIElementTypeSecureTextField\b/g) || [];
        console.log('Campos:', inputs.length, 'protegidos:', seguros.length,
          'teclado:', await driver.isKeyboardShown(), 'alerta:', xml.includes('<XCUIElementTypeAlert'));
        // O teclado pode encobrir o campo e fazer isDisplayed devolver false.
        const encontrados = await driver.$$(seletor(chave));
        if (encontrados.length) {
          await encontrados[0].setValue(valor);
          return;
        }
      }
      await (await ver(chave)).setValue(valor);
      if (ios && ['primeiroNome','sobrenome','telefone','email'].includes(chave)) return;
      if (await driver.isKeyboardShown()) {
        try { await driver.hideKeyboard(); }
        catch (e) { if (!ios) throw e; }
      }
    }
  };
}
