export function tela(driver, ios, produto) {
  const campos = {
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
  const placeholders = {
    nome: 'Enter your name', celular: 'Enter your mobile number',
    rua: 'Enter your address', cidade: 'City', estado: 'State', cep: 'ZipCode'
  };
  const atributos = ['resource-id','text','content-desc','hint'];
  function seletor(chave) {
    if (ios) {
      // O formulário da EBAC não fornece testID para estes seis campos.
      if (placeholders[chave])
        return '-ios predicate string:value == '+JSON.stringify(placeholders[chave]);
      if (chave === 'produto' || chave === 'nomeDetalhe') return '~'+produto;
      return '~'+campos[chave][0];
    }
    if (['produto','nomeDetalhe'].includes(chave)) {
      return '//*[' + atributos.map(a => 'contains(@'+a+','+JSON.stringify(produto)+')').join(' or ') + ']';
    }
    const pos = ['nome','celular','rua','cidade','estado','cep'].indexOf(chave);
    if (pos >= 0) return '(//android.widget.EditText)['+(pos+1)+']';
    return '//*[' + campos[chave].flatMap(v => atributos.map(a => '@'+a+'="'+v+'"')).join(' or ') + ']';
  }
  async function localizar(chaves) {
    let encontrado;
    await driver.waitUntil(async () => {
      for (const chave of chaves) {
        const alvo = seletor(chave);
        const elementos = ios ? [await driver.$(alvo)] : await driver.$$(alvo);
        for (const el of elementos) {
          if (await el.isDisplayed()) {
            encontrado = {el, chave};
            return true;
          }
        }
      }
      return false;
    }, {timeout: ios ? 60000 : 20000, interval: 400, timeoutMsg: 'Tela esperada: '+chaves.join(' ou ')});
    return encontrado;
  }
  async function ver(chave) {
    try {
      return (await localizar([chave])).el;
    } catch (erro) {
      if (ios && chave === 'inicio') {
        // Classificar localmente. A árvore pode conter dados pessoais.
        const xml = await driver.getPageSource().catch(() => '');
        const avisos = [
          [/Please enter|valid email/i, 'Verifique o preenchimento dos campos.'],
          [/Unable to login into app/i, 'O aplicativo informou falha genérica de login.'],
          [/invalid credentials|incorrect password|wrong password|invalid password|user not found|invalid email or password|password is incorrect|não encontrado|senha incorreta/i, 'A loja recusou os dados de login.'],
          [/name="warning"/, 'O aplicativo exibiu um aviso de login.'],
          [/name="btnLogin"/, 'O aplicativo permaneceu na tela de login.'],
          [/name="Search Products"/, 'Busca visível com outro identificador.']
        ];
        const aviso = avisos.find(([padrao]) => padrao.test(xml));
        if (aviso) throw Error(aviso[1], {cause: erro});
      }
      throw erro;
    }
  }
  return {
    ver, primeiro: async chaves => (await localizar(chaves)).chave,
    texto: async chave => (await ver(chave)).getText(),
    tocar: async chave => (await ver(chave)).click(),
    async digitar(chave, valor) {
      await (await ver(chave)).setValue(valor);
      if (await driver.isKeyboardShown()) {
        try { await driver.hideKeyboard(); }
        catch (e) { if (!ios) throw e; }
      }
    }
  };
}
