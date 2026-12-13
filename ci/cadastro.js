import { randomBytes } from 'node:crypto';

export function contaTeste() {
  return {
    email: 'qa' + randomBytes(10).toString('hex') + '@example.org',
    senha: 'Qa7!' + randomBytes(10).toString('hex')
  };
}

export async function cadastrar(ui) {
  const {email, senha} = contaTeste();
  await ui.tocar('perfil');
  await ui.tocar('cadastro');
  for (const [campo, valor] of [
    ['primeiroNome','Cliente'], ['sobrenome','Teste'], ['telefone','11000000000'],
    ['email',email], ['senha',senha], ['confirmacao',senha]
  ]) await ui.digitar(campo, valor);
  await ui.tocar('criar');
  // O IPA da EBAC autentica a nova conta ao receber o ID do cadastro.
  await ui.ver('inicio');
}
