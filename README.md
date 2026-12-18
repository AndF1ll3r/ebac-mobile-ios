# Loja EBAC • iOS

Automação de compra com WebdriverIO e Appium. A suíte usa uma sessão por execução. Se uma etapa falhar, as dependentes ficam marcadas como ignoradas.

| Etapa | Verificação |
|---|---|
| Perfil e login | Retorno à Home com a busca disponível |
| Browse e carrinho | Detalhe do produto escolhido e nome exato no carrinho |
| Endereço | Reutiliza o endereço salvo ou cadastra seis campos fictícios e aguarda a opção de pagamento |
| Checkout | Seleciona Cash on Delivery e exige a confirmação e a ação Go Back Home |

## Resultado no simulador iOS

[Registro do GitHub Actions — job compra](https://github.com/AndF1ll3r/ebac-mobile-ios/actions/runs/50212010835/job/154858596268) · [Código testado](https://github.com/AndF1ll3r/ebac-mobile-ios/tree/31a16ca62c175d46ba603340baa1606c4fa060bb)

**iPhone 16 Pro • iOS 18.6 • 1 etapa com falha e 3 ignoradas.** Expanda “Executar as quatro etapas” para consultar a saída de `npm run ios`. A API confirmou o cadastro fictício. No login, o aplicativo exibiu um aviso e o teste não detectou a tela inicial. As etapas de produto, endereço e checkout foram ignoradas.

Na preparação, a consulta ao catálogo retornou zero produtos. O registro não estabelece relação entre esse resultado e o aviso de login. Continua pendente uma execução com as quatro etapas aprovadas.

## Seletores no iOS

Em [tela.js](tela.js), os controles com identificador usam Accessibility ID, como `~btnLogin`, `~addToCart` e `~completeCheckout`. Os seis campos de endereço sem identificador próprio usam predicados nativos pelo texto de preenchimento. O fluxo iOS não usa XPath.

## Verificação local
Com Node.js 24 e npm, execute `npm ci` e `npm test`. Quatro testes simulam a interface para verificar os dois caminhos de endereço, produto incorreto e ausência de confirmação. Um quinto teste confere os seletores iOS com um driver simulado. Esses testes locais não executam o aplicativo.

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

Configure DEVICE conforme o simulador instalado e UDID se houver vários dispositivos. A sessão usa a porta 4723. As esperas de tela têm limite de 60 segundos no iOS e 20 segundos no Android. Confira os seletores em tela.js com Appium Inspector se o aplicativo mudar. Os identificadores foram consultados na versão iOS 5c5705a da EBAC. O fluxo está em fluxo.js e a configuração em e2e/suite.js.

## BrowserStack App Automate

Esta opção permite iniciar o teste pelo Linux. Após npm ci, envie o IPA de teste ao App Automate e copie a referência bs:// retornada. Configure BROWSERSTACK_USERNAME e BROWSERSTACK_ACCESS_KEY como variáveis secretas do ambiente. Defina EMAIL e SENHA da conta de demonstração conforme acima. Execute com um modelo disponível no seu plano.

```bash
APP='bs://SUBSTITUA' DEVICE='iPhone 15' npm run ios
```

Para a entrega, confira se os quatro subtestes passaram sem falhas nem etapas ignoradas. Capture o terminal com o comando e o resultado ou obtenha o vídeo da sessão no App Automate. Revise a gravação antes de compartilhar para proteger dados de acesso. A suíte principal também entra na contagem do Node.

## Simulador no GitHub Actions

O fluxo manual cria uma conta fictícia na API da loja a cada execução. Usa dados gerados em memória e dispensa os segredos do GitHub. Em Actions → Compra no simulador iOS, clique em Run workflow na main. Se chegar ao checkout, o teste envia um pedido de demonstração. O arquivo da EBAC contém um executável x86_64 e o fluxo usa macOS Intel.

Abra o job compra e expanda “Executar as quatro etapas”. Capture o resultado apenas se os quatro subtestes passarem sem etapas ignoradas. O teste principal aparece na contagem como quinto teste.
