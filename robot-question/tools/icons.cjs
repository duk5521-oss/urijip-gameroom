// data.js에 나온 그림만 골라 icons.js를 만든다. 사용: node tools/icons.cjs <@iconify-json/fluent-emoji-flat의 icons.json>
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..');
const { MISSIONS, PRIZES, FOLLOW, allAsks } = new Function(fs.readFileSync(path.join(dir, 'data.js'), 'utf8') + ';return{MISSIONS,PRIZES,FOLLOW,allAsks}')();
const all = JSON.parse(fs.readFileSync(process.argv[2]));
const drawn = n => /^([A-Z]|\d+|AGE|ZOO|YESTERDAY|CASE|ERASER|GLUE|HAIR|IGLOO|S:.*|BOT:.*)$/.test(n); // index.html이 직접 그리는 그림
const names = new Set(['woman-teacher', 'world-map', 'busts-in-silhouette', 'alarm-clock', 'thinking-face', 'wrapped-gift', 'speaking-head', 'star', 'house', 'gear', 'ear', 'telephone-receiver', 'waving-hand', 'speaker-high-volume', 'locked', 'game-die', 'thumbs-up', ...PRIZES]);
for (const m of MISSIONS) for (const q of m.qs) for (const x of [...q.scene, ...q.a]) names.add(x[0]);
for (const f of allAsks(Object.values(FOLLOW).flat())) for (const n of [f.pic, ...f.a.map(a => a[0])]) names.add(n);
for (const n of [...names]) if (n.includes('+')) { names.delete(n); n.split('+').forEach(x => names.add(x)); } // 'robot+kite'는 둘로 나눈다
const out = {}, missing = [];
for (const n of names) if (!drawn(n)) { const i = all.icons[all.aliases?.[n]?.parent || n]; i ? out[n] = i.body : missing.push(n); }
if (missing.length) { console.error('없는 그림 이름:', missing.join(', ')); process.exit(1); }
fs.writeFileSync(path.join(dir, 'icons.js'), '// Microsoft Fluent Emoji (flat), MIT License. 32x32 viewBox\nconst ICONS = ' + JSON.stringify(out).replace(/","/g, '",\n"') + ';\n');
console.log('그림', Object.keys(out).length);
