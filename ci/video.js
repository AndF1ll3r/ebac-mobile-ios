import {readFileSync, writeFileSync} from 'node:fs';
import {setTimeout as esperar} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

export async function baixar(id, auth, request = fetch, pausa = esperar) {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw Error('Identificador de sessão inválido');
  const api = 'https://api-cloud.browserstack.com/app-automate/sessions/' + id + '.json';
  for (let tentativa = 0; tentativa < 24; tentativa++) {
    if (tentativa) await pausa(5000);
    try {
      const info = await request(api, {headers:{Authorization:auth}, signal:AbortSignal.timeout(10000)});
      if ([401,403].includes(info.status)) break;
      if (!info.ok) continue;
      const url = (await info.json()).automation_session?.video_url;
      if (!url || new URL(url).protocol !== 'https:') continue;
      const res = await request(url, {signal:AbortSignal.timeout(45000)});
      if (!res.ok) continue;
      const data = Buffer.from(await res.arrayBuffer());
      if (data.toString('ascii',4,8) === 'ftyp') return data;
    } catch { /* A gravação pode estar em processamento. Não registrar a URL assinada. */ }
  }
  throw Error('Vídeo indisponível. Verifique a sessão no App Automate.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {BROWSERSTACK_USERNAME:user, BROWSERSTACK_ACCESS_KEY:key} = process.env;
  const auth = 'Basic ' + Buffer.from(user + ':' + key).toString('base64');
  writeFileSync('execucao.mp4', await baixar(readFileSync('sessao.txt','utf8').trim(), auth), {mode:0o600});
}
