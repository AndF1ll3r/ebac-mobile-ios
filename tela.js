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
    }, {timeout: 20000, interval: 400, timeoutMsg: 'Tela esperada: '+chaves.join(' ou ')});
    return encontrado;
  }
  const ver = async chave => (await localizar([chave])).el;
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
