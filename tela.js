export function tela(driver, ios, produto) {
  let emailDigitado;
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
    if (ios && chave === 'cartao') return '~productDetails';
    if (ios && chave === 'browse') {
      return '-ios predicate string:name ENDSWITH "Search Products" OR label ENDSWITH "Search Products" OR name == "search-products"';
    }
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
    selecionarCartao: ios ? async () => {
      await ver('cartao');
      const lista = await driver.$$('~productDetails');
      console.log('Cartões encontrados:', lista.length);
      let primeiro;
      for (const card of lista) {
        if (!await card.isDisplayed()) continue;
        const label = (await card.getAttribute('label')) || '';
        const nome = label.split(/\s*,?\s*R\$/)[0].trim();
        if (!nome || nome.includes('"') || nome === 'productDetails') continue;
        primeiro ??= {card,nome};
        if (nome === produto) { primeiro = {card,nome}; break; }
      }
      if (!primeiro) throw Error('Cartões sem nome de produto visível');
      produto = primeiro.nome;
      await primeiro.card.click();
      return produto;
    } : undefined,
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
        // O teclado sobrepõe os campos. Use a ação Next do próprio app.
        if (await driver.isKeyboardShown()) {
          const next = await driver.$('-ios predicate string:type == "XCUIElementTypeButton" AND (name ==[c] "next" OR label ==[c] "next")');
          if (await next.isExisting()) await next.click();
          else await driver.keys(['\n']);
        }
        const indice = chave === 'senha' ? 1 : 2;
        const campo = await driver.$('(//XCUIElementTypeSecureTextField)[' + indice + ']');
        if (!(await driver.isKeyboardShown())) await campo.click();
        await campo.addValue(valor);
        const preenchido = await campo.getAttribute('value');
        if (emailDigitado && await emailDigitado.el.getAttribute('value') !== emailDigitado.valor)
          throw Error('O foco permaneceu no e-mail. Cadastro interrompido.');
        if (!preenchido || preenchido.length !== valor.length)
          throw Error('Quantidade de caracteres incorreta em ' + chave);
        return;
      }
      const el = await ver(chave);
      await el.setValue(valor);
      if (ios && chave === 'email') emailDigitado = {el, valor};
      if (ios && ['primeiroNome','sobrenome','telefone','email'].includes(chave)) return;
      if (await driver.isKeyboardShown()) {
        try { await driver.hideKeyboard(); }
        catch (e) { if (!ios) throw e; }
      }
    }
  };
}
