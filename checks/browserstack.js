import {test} from 'node:test';
import assert from 'node:assert/strict';
import {opcoes} from '../ci/browserstack.js';
import {baixar} from '../ci/video.js';

test('Configuração exige app remoto e permite gravação', () => {
  const env = {BROWSERSTACK_USERNAME:'ficticio', BROWSERSTACK_ACCESS_KEY:'teste'};
  assert.throws(()=>opcoes(env));
  const cfg = opcoes({...env, APP:'bs://abc'});
  assert.equal(cfg.capabilities['bstack:options'].video,true);
  assert.equal(cfg.capabilities.platformName,'iOS');
  assert.equal(cfg.hostname,'hub-cloud.browserstack.com');
});
test('Aguarda o processamento e não repassa a chave à URL de vídeo', async () => {
  let consultas=0;
  const mp4 = Buffer.from('0000ftypisom');
  const chamadas=[];
  const resposta = await baixar('abc','teste',async (url, opts)=>{
    chamadas.push(opts.headers);
    if (url.endsWith('.json')) {
      consultas++;
      return Response.json({automation_session:{video_url:consultas>1?'https://example.org/video':''}});
    }
    return new Response(mp4);
  }, async()=>{});
  assert.equal(consultas,2);
  assert.deepEqual(chamadas,[{Authorization:'teste'},{Authorization:'teste'},undefined]);
  assert.deepEqual(resposta,mp4);
});
test('Recusa falha de autenticação',async()=>{
  await assert.rejects(baixar('abc','teste',async()=>new Response(null,{status:401})),/indisponível/);
});
