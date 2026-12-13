# Loja EBAC • Módulo 29

Automação de compra com WebdriverIO e Appium. A suíte usa uma sessão por execução. Se uma etapa falhar, as dependentes ficam marcadas como ignoradas.

| Etapa | Verificação |
|---|---|
| Perfil e login | Retorno à Home com a busca disponível |
| Browse e carrinho | Detalhe do produto escolhido e nome exato no carrinho |
| Endereço | Reutiliza o endereço salvo ou cadastra seis campos fictícios e aguarda a opção de pagamento |
| Checkout | Seleciona Cash on Delivery e exige a confirmação e a ação Go Back Home |

## Verificação local
Com Node.js 24 e npm, execute `npm ci` e `npm test`. Os quatro testes simulam a interface para verificar os dois caminhos de endereço, produto incorreto e ausência de confirmação. Todos passaram no Linux. A execução em dispositivo continua pendente.

## Aplicativo

Use apenas uma conta descartável de treinamento, desconectada, com carrinho vazio. O teste grava endereço quando necessário e envia um pedido na loja de demonstração. Para testar ambos os caminhos, rode com uma conta sem endereço e repita com endereço salvo. O produto padrão é Ingrid Running Jacket. Defina PRODUTO com o nome exato de outro item visível em Browse se o catálogo mudar.

Instale Appium 3 com `npm install -g appium@3`. Instale o driver da plataforma e inicie o servidor com `appium --address 127.0.0.1`.

- **iOS** — macOS com Xcode, simulador iniciado e `appium driver install xcuitest`. Extraia [LojaEBAC-sim.zip](https://github.com/EBAC-QE/ebac-store-mobile-tests/tree/ios/app) e use a pasta .app. Para iPhone físico, use LojaEBAC.ipa compatível com a assinatura do aparelho, WebDriverAgent configurado e UDID.
- **Android** — JDK 17, Android SDK, emulador em `adb devices` e `appium driver install uiautomator2`. Use o APK da loja ou o pacote .apks extraído do [arquivo Android da EBAC](https://github.com/EBAC-QE/ebac-store-mobile-tests/tree/apks/app). A versão Android pode exigir ajustes de seletores.

Em outro terminal Bash, na raiz do projeto:

```bash
read -rp 'E-mail de teste: ' EMAIL
read -rsp 'Senha de teste: ' SENHA
export EMAIL SENHA
# Execute a linha da plataforma escolhida, ajustando os caminhos.
DEVICE='iPhone 15' APP='/caminho/LojaEBAC-sim.app' npm run ios
# APP='/caminho/ebacshop.apks' npm run android
unset EMAIL SENHA
```

Configure DEVICE conforme o simulador instalado e UDID se houver vários dispositivos. A sessão usa a porta 4723. As esperas de tela têm limite de 20 segundos. Confira os seletores em tela.js com Appium Inspector se o aplicativo mudar. Os identificadores foram consultados na versão iOS 5c5705a da EBAC. O fluxo está em fluxo.js e a configuração em e2e/suite.js.
