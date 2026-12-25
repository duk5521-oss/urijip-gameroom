// 개발용: 화면 크기별로 랩·잠긴 지역·탐험(화성)·식당(주문표)·마을(주소 카드)·도감(탐험 심해의 버튼, 바다 생물·요리·우표 목록과 카드)·진짜 로봇 카드를 재서 문제 목록을 돌려준다.
// 쓰는 법: http://localhost:8775/robot-lab/index.html?test=1&lock=1 을 원하는 창 크기로 열고,
//   const { check } = await import('./tests/layoutcheck.js'); await check()
// (test=1은 __rl 훅이 있어야 하고, lock=1은 잠긴 지역 카드를 보려고 붙인다.) 결과 problems가 []이면 통과.
import { loadPartImages } from '../robotview.js';
import { showCard } from '../cards.js';
import { DEX } from '../creatures.js';
import { LINES, say, hush } from '../nova.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const $ = s => document.querySelector(s);
const vis = e => e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
const box = e => e.getBoundingClientRect();
const overlap = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
const insideView = r => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;

// 네모 r이 e를 가리나. 그림은 비치는 구석을 빼고 칠해진 점이 덮일 때만 가린 것으로 친다
function covers(r, e) {
  const b = box(e);
  if (!overlap(r, b)) return false;
  if (!e.naturalWidth) return true;
  const c = document.createElement('canvas'), g = c.getContext('2d'), k = Math.min(b.width / e.naturalWidth, b.height / e.naturalHeight), w = e.naturalWidth * k, h = e.naturalHeight * k;   // object-fit: contain
  c.width = Math.ceil(b.width); c.height = Math.ceil(b.height);
  g.drawImage(e, (b.width - w) / 2, (b.height - h) / 2, w, h);
  const x = Math.max(0, r.left - b.left), y = Math.max(0, r.top - b.top), x2 = Math.min(b.width, r.right - b.left), y2 = Math.min(b.height, r.bottom - b.top);
  return g.getImageData(x, y, Math.max(1, x2 - x), Math.max(1, y2 - y)).data.some((v, i) => i % 4 === 3 && v > 128);
}

// 노바 말풍선이 뜰 때까지 기다렸다가 다 나온 자리에 둔다(나오는 동안 0.25초는 6px 위에서 내려온다).
// 검사가 부르는 click()은 진짜 터치가 아니라 소리 잠금이 안 풀린다. 그러면 노바는 목소리를 2.5초까지 기다렸다가 글자로 말하니, 그보다 오래 본다
async function bubbleUp(scr, bad) {
  const b = () => document.querySelector('#nova .bubble');
  for (const t0 = performance.now(); !vis(b()) && performance.now() - t0 < 4000;) await new Promise(r => setTimeout(r, 5));
  if (!vis(b())) bad(scr, '말풍선이 안 뜸');
  for (const an of b().getAnimations()) an.finish();
}

// 문서가 스크롤되면 안 된다(꽉 찬 화면)
const scroll = () => ({ x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight });
// 보이는 버튼 중 가장 낮은 것(최소 56px, 휴대폰 44px)
function buttons(sel) {
  const list = [...document.querySelectorAll(sel)].filter(vis).map(b => ({ name: (b.id || b.className || b.tagName) + ':' + (b.textContent || '').trim().slice(0, 8), h: Math.round(box(b).height) }));
  return list;
}
// 겹치면 안 되는 것들(보이는 것만)
function overlaps(sels) {
  const els = sels.flatMap(s => [...document.querySelectorAll(s)].filter(vis).map(e => ({ s, e })));
  const out = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    if (els[i].e.contains(els[j].e) || els[j].e.contains(els[i].e)) continue;
    if (overlap(box(els[i].e), box(els[j].e))) out.push(`${els[i].s}×${els[j].s}`);
  }
  return out;
}
// 글자가 잘리면 안 된다
function clipped(sels) {
  return sels.flatMap(s => [...document.querySelectorAll(s)].filter(vis).filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(() => s));
}

// 글자가 자기 상자(테두리나 바탕이 있는 가장 가까운 것) 밖으로 나가면 안 된다. 나간 글자 목록을 돌려준다(2px까지는 봐준다)
export function spill(doc = document) {
  const win = doc.defaultView, out = new Set(), w = doc.createTreeWalker(doc.body, 4);
  while (w.nextNode()) {
    const n = w.currentNode, t = n.textContent.trim(), p = n.parentElement;
    if (!t || !p || /SCRIPT|STYLE/.test(p.tagName) || !p.getClientRects().length || win.getComputedStyle(p).visibility === 'hidden') continue;
    const r = doc.createRange();
    r.selectNodeContents(n);
    const a = r.getBoundingClientRect(), slack = Math.max(0, (a.height - parseFloat(win.getComputedStyle(p).fontSize)) / 2);
    let b = p, c;
    for (; b && b !== doc.body; b = b.parentElement) {
      c = win.getComputedStyle(b);
      if (parseFloat(c.borderTopWidth) || c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)') break;
    }
    if (!b || b === doc.body || a.width < 2) continue;
    const q = b.getBoundingClientRect();
    const over = Math.max(q.left - a.left, a.right - q.right, q.top - a.top - slack, a.bottom - q.bottom - slack);
    if (over > 2) out.add(`${b.id || b.className} "${t.slice(0, 12)}" ${Math.round(over)}px`);
  }
  return [...out];
}

// stage: 'lab' | 'lock' | 'world' | 'kitchen' | 'town' | 'dex' | 'card' 중 하나만 재거나(스크린샷 사이에 끼울 때), 없으면 차례로 전부 잰다.
export async function check(stage) {
  const small = Math.min(innerWidth, innerHeight) < 500;   // 휴대폰
  const minH = small ? 44 : 56;
  const out = (window.__lc = window.__lc || { w: innerWidth, h: innerHeight, minH, problems: [] }), problems = out.problems;
  const want = n => !stage || stage === n;
  const bad = (scr, msg) => problems.push(`${scr}: ${msg}`);
  const base = (scr) => {
    const s = scroll();
    if (s.x > 1 || s.y > 1) bad(scr, `문서 스크롤 x${s.x} y${s.y}`);
    return s;
  };
  const RL = window.__rl;
  if (!RL) return { problems: ['?test=1 로 열어야 해요(__rl 없음)'] };

  // ── 랩 ──
  if (want('lab')) {
  if (!RL.idle() && $('#start') && !$('#start').hidden) RL.tapStart();
  await wait(1500);
  out.lab = { scroll: base('랩') };
  const labBtns = buttons('#lab button, #lab a.btn');
  out.lab.minBtn = Math.min(...labBtns.map(b => b.h));
  for (const b of labBtns) if (b.h < minH) bad('랩', `버튼 낮음 ${b.name} ${b.h}px`);
  // 진열대(보이는 것)·로봇 무대·출동·위쪽 줄은 서로 겹치면 안 된다
  const ov = overlaps(['.shelf', '#stage', '#go', '#map', '.top .btn', '#tabs', '#nova .orb']);
  out.lab.overlap = ov;
  for (const o of ov) bad('랩', `겹침 ${o}`);
  for (const o of spill()) bad('랩', `글자가 상자 밖 ${o}`);

  }
  // ── 잠긴 지역 카드: 이름이 보이고, 눌렀을 때 말풍선이 화면 안 ──
  if (want('lock')) {
  const soon = [...document.querySelectorAll('.rg.soon')].filter(vis);
  out.lock = { n: soon.length };
  for (const rg of soon) {
    const nm = rg.querySelector('.nm');
    const r = box(nm);
    const cut = nm.scrollWidth > nm.clientWidth + 1 || r.width < 8 || getComputedStyle(nm).display === 'none';
    if (cut) bad('잠금', `${nm.textContent} 이름이 안 보임(폭 ${Math.round(r.width)}px)`);
    if (!insideView(box(rg))) bad('잠금', `${nm.textContent} 카드가 화면 밖`);
    if (box(rg).height < minH) bad('잠금', `${nm.textContent} 카드 낮음 ${Math.round(box(rg).height)}px`);
  }
  if (soon[0]) {
    soon[0].click();
    await wait(250);
    const tip = soon[0].querySelector('.tip');
    const tr = box(tip);
    out.lock.tip = { visible: getComputedStyle(tip).opacity, left: Math.round(tr.left), right: Math.round(tr.right), top: Math.round(tr.top) };
    if (getComputedStyle(tip).opacity < 0.5) bad('잠금', '"곧 열려요!"가 안 뜸');
    else if (!insideView(tr)) bad('잠금', `"곧 열려요!"가 화면 밖 (${Math.round(tr.left)}~${Math.round(tr.right)})`);
    if (RL.screen() !== 'lab') bad('잠금', '잠긴 지역을 눌렀는데 화면이 바뀜');
  }
  out.lock.nova = checkNova('잠금', bad);
  }

  // ── 탐험(화성) ──
  if (want('world')) {
  await RL.enterWorld('mars');
  await wait(1800);
  out.world = { scroll: base('탐험') };
  const wb = buttons('#world button, #world .tool, #world .sp');
  out.world.minBtn = Math.min(...wb.map(b => b.h));
  for (const b of wb) if (b.h < minH) bad('탐험', `버튼 낮음 ${b.name} ${b.h}px`);
  const wov = overlaps(['#world .stick', '#world .tool', '#world .sp', '#world .back, #world .btn', '#world .goal']);
  out.world.overlap = wov;
  for (const o of wov) bad('탐험', `겹침 ${o}`);
  for (const s of ['#world .stick', '#world .tool', '#world .sp', '#world .goal']) for (const e of document.querySelectorAll(s)) if (vis(e) && !insideView(box(e))) bad('탐험', `${s} 화면 밖`);
  out.world.nova = checkNova('탐험', bad);
  }

  // ── 식당: 주문표·할 일 그림·말풍선, 새 주문과 ✔, 버튼 둘인 카드 ──
  if (want('kitchen')) {
  if (RL.world) RL.world.stop();
  await RL.enterWorld('kitchen', { body: 'core', move: 'wheel', left: 'claw', right: 'flipper' });
  const s = RL.world.state, k = s.kitchen, p = k.devices.find(d => d.id === 'pan1'), pot = k.devices.find(d => d.tool === 'pot');
  // 재료 셋짜리 주문, 준비됨(초록), 드린 카드가 한꺼번에. 팬은 뒤집을 때
  Object.assign(k, { served: 12, stage: 12, round: 12, total: 17 });
  ['dish-ramen', 'dish-friedrice', 'dish-burger'].forEach((d, i) => { k.seats[i].dish = d; });
  Object.assign(p, { state: 'flip', t: 0, foods: ['dough', 'kimchi'], dish: 'dish-kimchi' });
  Object.assign(pot, { state: 'idle', foods: ['noodle', 'egg', 'pajeon'] });
  s.x = p.x + 0.5; s.y = p.y + 1.5; s.facing = [0, -1];
  k.seats[1].mood = 'eat'; k.seats[1].ate = 'dish-friedrice'; k.seats[1].t = -9;
  await wait(900);
  for (const e of document.querySelectorAll('#world :is(.order, .plates)')) for (const an of e.getAnimations()) if (['orderIn', 'platesBump'].includes(an.animationName)) an.finish();   // 새 주문이 튀어나오는 동안은 작고, 접시는 커진다
  out.kitchen = { scroll: base('식당'), order: [...document.querySelectorAll('#world .order')].map(e => { const b = box(e); return [b.width, b.height].map(Math.round); }) };
  if (out.kitchen.order.length !== 3) bad('식당', '주문표가 세 칸이 아님');
  if ([...document.querySelectorAll('#world .todo')].filter(vis).length !== 2) bad('식당', '할 일 그림이 안 보임');
  for (const [w, h] of out.kitchen.order) if (w < 56 || h < 56) bad('식당', `주문 칸이 작음 ${w}×${h}`);
  for (const b of buttons('#world button')) if (b.h < minH) bad('식당', `버튼 낮음 ${b.name} ${b.h}px`);
  const go = $('#world .order.ready .ready');
  if (!go || !vis(go.querySelector('svg'))) bad('식당', '준비됨이 안 보임');
  else if (vis(go.querySelector('b')) && box(go.querySelector('b')).bottom > box(go).bottom + 3) bad('식당', '준비됨 글자가 안 들어감');
  for (const e of document.querySelectorAll('#world .order :is(.foods [data-food], .toolpic img)')) if (vis(e) && (box(e).width < 28 || box(e).height < 28)) bad('식당', `카드 그림이 작음 ${e.dataset.food || '기구'} ${box(e).width.toFixed(1)}×${box(e).height.toFixed(1)}`);
  for (const e of document.querySelectorAll('#world .order :is(.foods, .toolpic, .ready b)')) if (vis(e)) { const c = box(e.closest('.order')), b = box(e); if (b.right > c.right + 1 || b.left < c.left - 1) bad('식당', `카드 밖으로 나감 ${e.className || '준비됨'} ${Math.round(b.right - c.right)}px`); }
  for (const c of document.querySelectorAll('#world .order')) for (const o of overlaps([c.querySelector('.foods'), c.querySelector('.toolpic'), c.querySelector('.dish')].filter(vis).map((e, i) => { e.dataset.lay = 'k' + [...document.querySelectorAll('#world .order')].indexOf(c) + i; return `[data-lay="${e.dataset.lay}"]`; }))) bad('식당', `카드 속 겹침 ${o}`);
  const end = Math.round(box($('#world .orders')).bottom);
  out.kitchen.boardEnd = end; out.kitchen.cell = +(RL.world.fit().w / 12).toFixed(1);
  if (innerHeight <= 400 && end > 67) bad('식당', `주문표 아래 끝 ${end}px`);
  if (out.kitchen.cell < 44) bad('식당', `주방 한 칸 ${out.kitchen.cell}px`);
  const parts = ['#world .order', '#world .plates', '#world .back', '#world .dexbtn', '#world .goal', '#world .stick', '#world .tool', '#world .sp', '#nova .orb'];
  for (const o of overlaps(parts)) bad('식당', `겹침 ${o}`);
  for (const o of spill()) bad('식당', `글자가 상자 밖 ${o}`);
  for (const q of [...parts, '#world .todo']) for (const e of document.querySelectorAll(q)) if (vis(e) && !insideView(box(e))) bad('식당', `${q} 화면 밖`);
  for (const o of overlaps(['#world .todo', '#world .sp'])) bad('식당', `겹침 ${o}`);
  const line = say(Object.keys(LINES).filter(q => /^(order|cook|trash|menu)\./.test(q)).sort((a, b) => String(LINES[b].text || LINES[b]).length - String(LINES[a].text || LINES[a]).length)[0]);   // 가장 긴 안내. 말풍선이 주문표를 안 가린다
  await bubbleUp('식당', bad);
  out.kitchen.nova = checkNova('식당', bad);
  for (const o of overlaps(['#world .order', '#nova .bubble'])) bad('식당', `겹침 ${o}`);
  await line; hush();
  // 은쟁반: 이름과 새 음식까지 다 화면 안에
  RL.world.ui.reward({ part: 'hook', dishes: ['dish-pizza', 'dish-pasta', 'dish-chococake'] });
  await wait(2700);
  for (const e of document.querySelectorAll('#world .tray :is(.gift img, .nm, .menu span)')) if (!insideView(box(e))) bad('은쟁반', `${e.className || e.localName} 화면 밖`);
  for (const o of overlaps(['#world .tray .nm', '#world .tray .menu', '#world .tray .base'])) bad('은쟁반', `겹침 ${o}`);
  if (!$('#world .tray .nm')) bad('은쟁반', '이름이 없음');
  // 말하는 내내 말풍선이 새 파츠·이름·새 음식을 안 가린다
  for (const key of ['reward.first', 'reward.more']) {
    const line = say(key);
    await bubbleUp('은쟁반', bad);
    const items = [...document.querySelectorAll('#world .tray :is(.gift > *, .nm, .menu span)')], over = $('#nova .bubble');
    if (items.length !== 5) bad('은쟁반', `그림이 모자람 ${items.length}`);
    for (const e of items) if (vis(over) && covers(box(over), e)) bad('은쟁반', `${key} 말풍선이 ${e.className || e.localName}을 가림`);
    await line; hush();
  }
  if (!stage) {
    RL.world.stop();
    $('#world').hidden = true; $('#card').hidden = false;
    const done = showCard($('#card'), 'kitchen', { actions: [['more', '더 요리하기'], ['lab', '랩으로']] });
    for (let i = 0; i < 60 && $('#card .acts').hidden; i++) await wait(100);
    base('식당 카드');
    const two = [...document.querySelectorAll('#card .acts .close')];
    for (const b of two) { if (box(b).height < minH) bad('식당 카드', `버튼 낮음 ${b.textContent}`); if (!insideView(box(b))) bad('식당 카드', `${b.textContent} 화면 밖`); }
    for (const o of overlaps(['#card .real .photo', '#card .real ul', '#card .real .like', '#card .acts .close'])) bad('식당 카드', `겹침 ${o}`);
    for (const o of spill()) bad('식당 카드', `글자가 상자 밖 ${o}`);
    two[1].click(); await done;
    $('#card').hidden = true; $('#world').hidden = false;
  }
  }

  // ── 마을: 주소 카드(하나·둘 든 때, ✔)·크게 뜬 카드·할 일 그림·말풍선 ──
  if (want('town')) {
  if (RL.world) RL.world.stop();
  await RL.enterWorld('town', { body: 'core', move: 'wheel', left: 'claw', right: 'water' });
  const s = RL.world.state, t = s.town, { post, homes } = s.region;
  const parts = ['#world .order', '#world .back', '#world .dexbtn', '#world .goal', '#world .stick', '#world .tool', '#world .sp', '#nova .orb'];
  // 글이 가장 긴 두 집(로봇 동상 옆 검은 기와지붕, 바람개비 옆 남색 둥근 지붕)으로
  ['taekwondo', 'star', 'bakery'].forEach((home, i) => { t.parcels[i].home = home; t.parcels[i].state = 'shelf'; });
  t.parcels = t.parcels.map(p => ({ ...p }));
  s.x = post.x + 1.5; s.y = post.y + 1.5;
  // 카드 글: 보이는 카드마다 15px 이상, 테두리에서 3px 넘게 떨어지고, 그림과 겹치지 않는다
  const sayRoom = scr => {
    for (const e of document.querySelectorAll('#world .order')) for (const an of e.getAnimations()) if (an.animationName === 'orderIn') an.finish();   // 새 택배가 튀어나오는 동안은 커진다
    for (const e of [...document.querySelectorAll('#world .order .say')].filter(vis)) {
      const r = document.createRange(); r.selectNodeContents(e);
      const card = e.closest('.order'), c = box(card), bw = parseFloat(getComputedStyle(card).borderLeftWidth), t = r.getBoundingClientRect(), pic = box(card.querySelector('.pics')), fs = parseFloat(getComputedStyle(e).fontSize), name = e.textContent.trim();
      if (fs < 15) bad(scr, `카드 글자가 작음 ${name} ${fs.toFixed(1)}px`);
      if (t.right > c.right - bw - 3 || t.top < c.top + bw || t.bottom > c.bottom - bw) bad(scr, `카드 글이 테두리에 닿음 ${name} ${(c.right - bw - t.right).toFixed(1)}px`);
      if (t.left < pic.right - 1) bad(scr, `카드 글이 그림과 겹침 ${name} ${(t.left - pic.right).toFixed(1)}px`);
    }
  };
  for (const three of [['taekwondo', 'star', 'bakery'], ['star', 'fire', 'farm'], ['fire', 'library', 'diving'], ['camp', 'vet', 'star'], ['library', 'fire', 'camp'], ['diving', 'farm', 'vet']]) {   // 집마다, 든 카드 하나
    t.parcels = t.parcels.map((p, i) => ({ ...p, home: three[i], state: i ? 'shelf' : 'held' }));
    await wait(80);
    sayRoom(`마을 카드 ${three[0]}`);
  }
  t.parcels = t.parcels.map((p, i) => ({ ...p, home: ['taekwondo', 'star', 'bakery'][i], state: 'shelf' }));
  await wait(1900);
  for (const [held, done] of [[0, 0], [1, 0], [2, 0], [2, 1]]) {
    t.parcels.forEach((p, i) => { p.state = i < held ? 'held' : i === 2 && done ? 'done' : 'shelf'; });
    await wait(250);
    const scr = `마을(든 것 ${held})`, big = $('#world .bigcard');
    if (held && !done && !(big && insideView(box(big)))) bad(scr, '큰 카드가 없거나 화면 밖');
    await wait(1900);
    if ($('#world .bigcard')) bad(scr, '큰 카드가 안 사라짐');
    base(scr);
    const cards = [...document.querySelectorAll('#world .order')].map(e => { const b = box(e); return [b.width, b.height].map(Math.round); });
    out.town = { ...out.town, [held + done]: cards };
    if (cards.length !== 3) bad(scr, '주소 카드가 세 장이 아님');
    for (const [w, h] of cards) if (w < 56 || h < 56) bad(scr, `카드가 작음 ${w}×${h}`);
    for (const b of buttons('#world button')) if (b.h < minH) bad(scr, `버튼 낮음 ${b.name} ${b.h}px`);
    for (const o of overlaps(parts)) bad(scr, `겹침 ${o}`);
    for (const q of parts) for (const e of document.querySelectorAll(q)) if (vis(e) && !insideView(box(e))) bad(scr, `${q} 화면 밖`);
    for (const o of overlaps(['#world .order .say', '#world .order .pics'])) bad(scr, `겹침 ${o}`);
    for (const o of spill()) bad(scr, `글자가 상자 밖 ${o}`);
    sayRoom(scr);
  }
  const [hx, hy] = homes.find(h => h.id === 'star').host;
  s.x = hx + 0.5; s.y = hy + 1.5;
  await wait(400);
  if ([...document.querySelectorAll('#world .todo')].filter(vis).length !== 1) bad('마을', '할 일 그림이 안 보임');
  for (const o of overlaps(['#world .todo', '#world .sp'])) bad('마을', `겹침 ${o}`);
  hush();
  const line = say('event.smoke');   // 가장 긴 편인 말. 말풍선이 주소 카드를 안 가린다
  await bubbleUp('마을', bad);
  out.town.nova = checkNova('마을', bad);
  for (const o of overlaps(['#world .order', '#nova .bubble'])) bad('마을', `겹침 ${o}`);
  await line; hush();
  }

  // ── 도감: 심해 화면의 버튼 → 목록(0·14마리) → 카드 14장 ──
  if (want('dex')) {
  const had = [...RL.getProgress().dex];
  const fill = ids => RL.getProgress().dex.splice(0, 99, ...ids);   // 화면만 보려고 잠깐 바꾼다(저장하지 않는다)
  // 창(dexIn)은 조금 작게, 목록 칸(cellIn)은 아래에서 나온다. 다 나온 자리를 잰다
  const press = async b => { b.click(); await wait(450); for (const c of document.querySelectorAll('#dex .view, #dex .cell')) for (const a of c.getAnimations()) if (/^(cell|dex)In$/.test(a.animationName)) a.finish(); };
  const tidy = (scr, sels) => {
    base(scr);
    for (const o of spill()) bad(scr, `글자가 상자 밖 ${o}`);
    for (const s of sels) for (const e of document.querySelectorAll(s)) if (vis(e) && !insideView(box(e))) bad(scr, `${s} 화면 밖`);
    for (const o of overlaps(sels)) bad(scr, `겹침 ${o}`);
    for (const b of buttons('#dex button')) if (b.h < minH) bad(scr, `버튼 낮음 ${b.name} ${b.h}px`);
  };
  if (RL.world) RL.world.stop();   // 앞에서 연 화성을 치운다
  await RL.enterWorld('sea');
  await wait(600);
  for (const b of buttons('#world .dexbtn')) if (b.h < minH) bad('심해', `도감 버튼 낮음 ${b.h}px`);
  for (const o of overlaps(['#world .back', '#world .dexbtn', '#world .goal', '#world .stick', '#world .tool', '#world .sp', '#nova .orb'])) bad('심해', `겹침 ${o}`);
  for (const ids of [[], DEX.sea]) {
    fill(ids);
    await press($('#world .dexbtn'));
    const scr = `도감 목록 ${ids.length}`;
    tidy(scr, ['#dex .exit', '#dex .tabs', '#dex .head h1', '#dex .cell', '#nova .orb']);
    for (const c of clipped(['#dex .cell .nm', '#dex .head h1'])) bad(scr, `글자가 잘림 ${c}`);
    if ([...document.querySelectorAll('#dex .cell .nm')].filter(vis).length !== 14) bad(scr, '이름·구역이 안 보임');
    if (document.querySelectorAll('#dex .cell').length !== 14) bad(scr, '14칸이 아님');
    if (!ids.length) await press($('#dex .exit'));
  }
  for (const id of DEX.sea) {
    await press($(`#dex .cell[data-id="${id}"]`));
    const scr = `도감 카드 ${id}`;
    tidy(scr, ['#dex .tags', '#dex .info h1', '#dex .fact', '#dex .again', '#nova .orb', ...(small && innerWidth > innerHeight ? [] : ['#dex .exit']), '#dex .tank']);   // 휴대폰 가로는 [목록]이 수조 구석에 있다
    for (const c of clipped(['#dex .info h1', '#dex .fact', '#dex .tags'])) bad(scr, `글자가 잘림 ${c}`);
    await press($('#dex .exit'));
  }
  // 요리 탭: 목록(0·12가지)과 카드 12장
  const food = () => $('#dex [role="tab"][data-tab="kitchen"]');
  for (const ids of [[], DEX.kitchen]) {
    fill(ids);
    await press($('#dex .exit'));
    await press($('#world .dexbtn'));
    await press(food());
    const scr = `요리 목록 ${ids.length}`;
    tidy(scr, ['#dex .exit', '#dex .tabs', '#dex .head h1', '#dex .cell', '#nova .orb']);
    for (const c of clipped(['#dex .cell .nm', '#dex .head h1'])) bad(scr, `글자가 잘림 ${c}`);
    if (document.querySelectorAll('#dex .cell').length !== 12) bad(scr, '12칸이 아님');
  }
  for (const id of DEX.kitchen) {
    await press($(`#dex .cell[data-id="${id}"]`));
    const scr = `요리 카드 ${id}`;
    tidy(scr, ['#dex .tags', '#dex .info h1', '#dex .fact', '#dex .again', '#nova .orb', ...(small && innerWidth > innerHeight ? [] : ['#dex .exit']), '#dex .tank']);
    for (const c of clipped(['#dex .info h1', '#dex .fact', '#dex .tags'])) bad(scr, `글자가 잘림 ${c}`);
    await press($('#dex .exit'));
  }
  // 우표 탭: 목록(0·12장)과 카드 12장
  for (const ids of [[], DEX.town]) {
    fill(ids);
    await press($('#dex .exit'));
    await press($('#world .dexbtn'));
    await press($('#dex [role="tab"][data-tab="town"]'));
    const scr = `우표 목록 ${ids.length}`;
    tidy(scr, ['#dex .exit', '#dex .tabs', '#dex .head h1', '#dex .cell', '#nova .orb']);
    for (const c of clipped(['#dex .cell .nm', '#dex .head h1', '#dex .tabs'])) bad(scr, `글자가 잘림 ${c}`);
    if ([...document.querySelectorAll('#dex .cell .nm')].filter(vis).length !== 12) bad(scr, '이름·구역 12개가 안 보임');
  }
  for (const id of DEX.town) {
    await press($(`#dex .cell[data-id="${id}"]`));
    const scr = `우표 카드 ${id}`;
    tidy(scr, ['#dex .tags', '#dex .info h1', '#dex .fact', '#dex .again', '#nova .orb', ...(small && innerWidth > innerHeight ? [] : ['#dex .exit']), '#dex .tank']);
    for (const c of clipped(['#dex .info h1', '#dex .fact', '#dex .tags'])) bad(scr, `글자가 잘림 ${c}`);
    await press($('#dex .exit'));
  }
  if (stage !== 'dex') await press($('#dex .exit'));
  fill(had);
  }

  // ── 진짜 로봇 카드 ──
  if (want('card')) {
  $('#lab').hidden = true; $('#world').hidden = true; $('#card').hidden = false;
  RL.world && RL.world.stop && RL.world.stop();
  const images = await loadPartImages();
  const done = showCard($('#card'), 'mars', { images });
  await wait(1500);
  out.card = { scroll: base('카드') };
  const card = $('#card .real');
  out.card.clipped = clipped(['#card .real h1', '#card .real li', '#card .real .like']);
  for (const c of out.card.clipped) bad('카드', `글자가 잘림 ${c}`);
  for (const s of ['#card .real h1', '#card .real .photo', '#card .real .anim', '#card .real ul', '#card .real .like']) {
    const e = card.querySelector(s.replace('#card .real ', ''));
    if (e && !insideView(box(e))) bad('카드', `${s} 화면 밖`);
  }
  // 폰 가로에서는 그림체 장면이 사진 귀퉁이에 겹쳐 놓이도록 만든 것이다(사진 안에 들어가면 정상)
  const cov = overlaps(['#card .real h1', '#card .real .photo', '#card .real .anim', '#card .real ul', '#card .real .like', '#card .real .close']).filter(o => {
    if (o !== '#card .real .photo×#card .real .anim') return true;
    const ph = box(card.querySelector('.photo')), an = box(card.querySelector('.anim'));
    return !(an.left >= ph.left - 1 && an.right <= ph.right + 1 && an.top >= ph.top - 1 && an.bottom <= ph.bottom + 1);
  });
  out.card.overlap = cov;
  for (const o of spill()) bad('카드', `글자가 상자 밖 ${o}`);
  for (const o of cov) bad('카드', `겹침 ${o}`);
  // [닫기]는 노바가 다 읽어야 나온다(테스트 모드는 대사가 빨라서 곧 나온다)
  for (let i = 0; i < 40 && $('#card .close')?.hidden; i++) await wait(250);
  const cl = $('#card .close');
  if (!cl || cl.hidden) bad('카드', '[닫기]가 안 나옴');
  else {
    const h = Math.round(box(cl).height);
    out.card.close = { h, inView: insideView(box(cl)) };
    if (h < minH) bad('카드', `[닫기] 낮음 ${h}px`);
    if (!insideView(box(cl))) bad('카드', '[닫기]가 화면 밖');
    out.card.scrollAfter = base('카드(닫기 뒤)');
    if (!stage) { cl.click(); await done; }   // 한 화면만 잴 때는 스크린샷을 찍도록 열어 둔다
  }
  }
  return out;
}

// 노바 말풍선이 보이면 화면 안에 있어야 한다
function checkNova(scr, bad) {
  const b = document.querySelector('#nova .bubble');
  if (!b || !vis(b) || !b.textContent.trim()) return 'no-bubble';
  const r = box(b);
  if (!insideView(r)) bad(scr, `말풍선이 화면 밖 (${Math.round(r.left)},${Math.round(r.top)} ~ ${Math.round(r.right)},${Math.round(r.bottom)})`);
  return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) };
}
