# Loja EBAC • iOS no BrowserStack

Na branch **ci**, cada push aciona [GitHub Actions](https://github.com/AndF1ll3r/ebac-mobile-ios/actions) para validar o código, conferir o hash SHA-256 do IPA da EBAC, enviá-lo ao App Automate e executar a compra em um iPhone 15 com iOS 17. A suíte usa uma sessão e um pedido de demonstração por execução. A branch main mantém a execução local.

## Configurar e executar

1. Em **Settings → Secrets and variables → Actions**, cadastre os segredos de repositório `BROWSERSTACK_USERNAME` e `BROWSERSTACK_ACCESS_KEY` da conta App Automate. O CI cria uma conta fictícia por execução com e-mail aleatório em example.org e senha descartável. O app autentica a conta após o cadastro. A suíte só avança quando a Home aparece. O CI não lê EMAIL nem SENHA. O cadastro pode persistir na base da demonstração. Opcionalmente configure a variável `PRODUTO` com um nome visível no catálogo.
2. Faça push em `ci`. Se a primeira execução falhar por falta de segredos, configure-os e use **Actions → Compra iOS no BrowserStack → Re-run all jobs**. O disparo manual via workflow_dispatch depende de o workflow estar na branch padrão.
3. Confira os quatro passos da compra no log e o resultado da sessão no [App Automate](https://app-automate.browserstack.com/dashboard/v2). O nome da build segue `ci-IDdaExecução-Tentativa`. A sessão consome minutos do plano.
4. Baixe o MP4 da sessão no painel. Alternativamente baixe o artefato **video-ios** no Actions em até sete dias, extraia o ZIP e execute `gpg --output execucao.mp4 --decrypt execucao.mp4.gpg`. Digite localmente a chave BrowserStack usada naquela execução quando o GPG pedir. Envie apenas o vídeo revisado à EBAC. Nunca compartilhe a chave.

O workflow tenta recuperar o vídeo mesmo após falhas da suíte, desde que exista uma sessão encerrada. Uma gravação de falha não comprova sucesso. `npm test` valida apenas a lógica com simulações.

## Execução local da suíte

Automação de compra com WebdriverIO e Appium. A suíte usa uma sessão por execução. Se uma etapa falhar, as dependentes ficam marcadas como ignoradas.

| Etapa | Verificação |
|---|---|
| Perfil e login | Retorno à Home com a busca disponível |
| Browse e carrinho | Detalhe do produto escolhido e nome exato no carrinho |
| Endereço | Reutiliza o endereço salvo ou cadastra seis campos fictícios e aguarda a opção de pagamento |
| Checkout | Seleciona Cash on Delivery e exige a confirmação e a ação Go Back Home |

## Verificação local
Com Node.js 24 e npm, execute `npm ci` e `npm test`. Os testes simulam a interface para verificar os dois caminhos de endereço, produto incorreto e ausência de confirmação. Todos passaram no Linux. A execução em dispositivo continua pendente.

## Aplicativo

Use apenas uma conta descartável de treinamento, desconectada, com carrinho vazio. O teste grava endereço quando necessário e envia um pedido na loja de demonstração. Para testar ambos os caminhos, rode com uma conta sem endereço e repita com endereço salvo. No iOS, a suíte prefere Ingrid Running Jacket e usa o primeiro cartão visível com nome se o produto não estiver na lista. Defina PRODUTO com o nome exato de outro item visível em Browse se o catálogo mudar.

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
