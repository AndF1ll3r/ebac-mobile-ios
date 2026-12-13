import assert from 'node:assert/strict';

export async function login(ui, conta) {
  await ui.tocar('perfil');
  await ui.digitar('email', conta.email);
  await ui.digitar('senha', conta.senha);
  await ui.tocar('login');
  await ui.ver('inicio');
}

export async function escolher(ui, produto) {
  await ui.tocar('browse');
  await ui.ver('busca');
  if (ui.selecionarCartao) produto = await ui.selecionarCartao();
  else await ui.tocar('produto');
  await ui.ver('adicionar');
  await ui.ver('nomeDetalhe');
  await ui.tocar('adicionar');
  assert.equal((await ui.texto('item')).trim(), produto, 'Produto incorreto no carrinho');
}

export async function endereco(ui) {
  const estado = await ui.primeiro(['salvo', 'novo']);
  if (estado === 'novo') {
    await ui.tocar('novo');
    for (const [campo, valor] of Object.entries({
      nome: 'Cliente Teste', celular: '11999990000', rua: 'Rua Exemplo 12',
      cidade: 'Sao Paulo', estado: 'SP', cep: '01001000'
    })) await ui.digitar(campo, valor);
    await ui.tocar('salvar');
  }
  await ui.ver('salvo');
  await ui.tocar('pagamento');
  await ui.ver('dinheiro');
}

export async function finalizar(ui) {
  await ui.tocar('dinheiro');
  await ui.tocar('checkout');
  await ui.ver('sucesso');
  await ui.ver('voltar');
}
