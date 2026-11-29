// gen.mjs로 보낸 작업(job_<V>_<st>.json)을 기다렸다 후보 그림을 <V>/<id>.png로 받는다
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const H = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude.json'), 'utf8')).mcpServers.pixellab;
let sid = null, rid = 1; const sleep = ms => new Promise(r => setTimeout(r, ms));
async function rpc(method, params, notify) {
  const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: cfg.headers.Authorization }; if (sid) h['Mcp-Session-Id'] = sid;
  const r = await fetch(cfg.url, { method: 'POST', headers: h, body: JSON.stringify(notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: rid++, method, params }) });
  if (r.headers.get('mcp-session-id')) sid = r.headers.get('mcp-session-id');
  const t = await r.text(); if (notify) return; const m = t.match(/^data: (.*)$/m); const j = JSON.parse(m ? m[1] : t); if (j.error) throw new Error(JSON.stringify(j.error).slice(0, 300)); return j.result;
}
await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'skicon', version: '1' } }); await rpc('notifications/initialized', {}, true);
for (const f of fs.readdirSync(H).filter(f => /^job_.*\.json$/.test(f))) {
  const J = JSON.parse(fs.readFileSync(path.join(H, f), 'utf8')), V = f.split('_')[1]; if (J.done) continue;
  let res;
  for (let k = 0; k < 60; k++) { res = await rpc('tools/call', { name: 'get_object', arguments: { object_id: J.oid } }); const t = res.content.map(c => c.text || '').join('\n'); if (!/creating|pending|processing/.test(t.split('\n')[0])) break; await sleep(20000); }
  const imgs = res.content.filter(c => c.type === 'image'), txt = res.content.map(c => c.text || '').join('\n');
  fs.writeFileSync(path.join(H, f.replace('.json', '.txt')), txt);
  fs.mkdirSync(path.join(H, V), { recursive: true });
  imgs.forEach((c, i) => fs.writeFileSync(path.join(H, V, (J.ids[i] || ('extra' + i)) + '.png'), Buffer.from(c.data, 'base64')));
  console.log(f, 'images', imgs.length, txt.slice(0, 200).replace(/\n/g, ' | '));
  if (imgs.length) { J.done = 1; fs.writeFileSync(path.join(H, f), JSON.stringify(J)); }
}
