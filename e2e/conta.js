import {randomBytes} from 'node:crypto';

export async function contaTeste() {
  const email = 'qa' + randomBytes(10).toString('hex') + '@example.com';
  const password = 'Ts9' + randomBytes(10).toString('hex');
  const base = 'https://lojaebac.ebaconline.art.br/public/';
  const res = await fetch(base+'addUser', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({firstName:'Cliente',lastName:'Teste',phone:'11999990000',
      email,password,repassword:password}), signal:AbortSignal.timeout(30000)
  });
  const json = await res.json().catch(()=>null);
  if (!res.ok || !json?.data?._id) throw Error('Cadastro de teste não confirmado. HTTP '+res.status);
  console.log('Cadastro fictício confirmado pela Loja EBAC.');
  const catalogo = await fetch(base+'getProducts?sortBy=popularity', {
    headers: {Cookie:'ebacStoreVersion=v2'}, signal:AbortSignal.timeout(20000)
  }).then(r=>r.json()).catch(()=>null);
  const nomes = catalogo?.products?.map(p=>p.name).filter(n=>typeof n==='string' && /^[a-zA-Z0-9 À-ÿ-]{3,55}$/.test(n));
  console.log('Produtos retornados pelo catálogo:',catalogo?.products?.length ?? 'indisponível');
  return {email,senha:password,produto:nomes?.[0]};
}
