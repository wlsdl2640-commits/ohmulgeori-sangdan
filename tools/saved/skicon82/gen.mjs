// 1차 스킬 아이콘 시안: create_1_direction_object 32칸 — 한 번에 64개(서로 다른 설명) · 10생성. 그림체 = 빌드 79 UI 아이콘(ui79/icons, 대표님 고름).
// node gen.mjs <변형 A|B> <시작> <개수>  → <변형>/<id>.png  (토큰은 ~/.claude.json에서 이 프로세스 안에서만)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const H = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude.json'), 'utf8')).mcpServers.pixellab;
const [V, st, cnt] = [process.argv[2] || 'A', +process.argv[3] || 0, +process.argv[4] || 64];
const M = JSON.parse(fs.readFileSync(path.join(H, 'motifs.json'), 'utf8')), ids = Object.keys(M).slice(st, st + cnt);
const STY = JSON.parse(fs.readFileSync(path.join(H, 'style8.json'), 'utf8'));
const PRE = { A: 'RPG skill icon, one clear emblem object centered, bold dark outline, readable at small size: ', B: 'RPG skill icon, dynamic action moment with a bright magical glow effect, bold dark outline, readable at small size: ' }[V];
let sid = null, rid = 1; const sleep = ms => new Promise(r => setTimeout(r, ms));
async function rpc(method, params, notify) {
  const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: cfg.headers.Authorization }; if (sid) h['Mcp-Session-Id'] = sid;
  const r = await fetch(cfg.url, { method: 'POST', headers: h, body: JSON.stringify(notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: rid++, method, params }) });
  if (r.headers.get('mcp-session-id')) sid = r.headers.get('mcp-session-id');
  const t = await r.text(); if (notify) return; const m = t.match(/^data: (.*)$/m); const j = JSON.parse(m ? m[1] : t); if (j.error) throw new Error(JSON.stringify(j.error).slice(0, 300)); return j.result;
}
await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'skicon', version: '1' } }); await rpc('notifications/initialized', {}, true);
const res = await rpc('tools/call', { name: 'create_1_direction_object', arguments: { description: PRE + (ids.length === 1 ? M[ids[0]] + '. No text, no letters, no crosses.' : 'a fantasy skill emblem'), name: 'skicon82_' + V + st, view: 'sidescroller', style_images: STY, item_descriptions: ids.map(k => PRE + M[k] + '. No text, no letters, no crosses.') } });
const txt = res.content.map(c => c.text || '').join('\n'); console.log(txt.slice(0, 600));
const oid = (txt.match(/object_id[":\s]+([0-9a-f-]{36})/) || txt.match(/([0-9a-f]{8}-[0-9a-f-]{27})/) || [])[1]; console.log('oid', oid);
fs.writeFileSync(path.join(H, `job_${V}_${st}.json`), JSON.stringify({ oid, ids }));
