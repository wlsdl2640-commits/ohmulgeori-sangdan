// 게임 hero.js의 틀 그림(FR_PAL · FR_IMG)을 그대로 꺼내 JSON으로: node game_ui.js <hero.js> <출력.json>
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const a = src.indexOf('const FR_PAL'), b = src.indexOf('const FR_URL');
const FR = new Function(src.slice(a, b) + '; return { FR_PAL, FR_IMG, frRows };')();
const out = { pal: FR.FR_PAL, img: {} };
for (const k of Object.keys(FR.FR_IMG)) out.img[k] = FR.frRows(FR.FR_IMG[k]);
fs.writeFileSync(process.argv[3], JSON.stringify(out));
