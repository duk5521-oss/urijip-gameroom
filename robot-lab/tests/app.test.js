// 화면 테스트: 랩 조립과 탐험 화면. 흐름은 appflow, 심해 촬영은 appsea, 로봇 식당은 appkitchen (한 묶음이 너무 오래 걸리지 않게 나눴다)
import { test, eq, ok } from './harness.js';
import { spill } from './layoutcheck.js';
import { START_PARTS } from '../parts.js';
import { KEY, sleep, frame, open, waitFor, saved, cell, sock, center, drag, openWorld, touch, noRoamers, LINES } from './apphelp.js';

test('랩이 열리고 진열대에 18칸: 가진 7칸은 누를 수 있고 11칸은 잠김', async () => {
  const w = await open();
  const cells = [...w.document.querySelectorAll('.shelf .cell')];
  eq(cells.length, 18);
  const usable = cells.filter(c => !c.classList.contains('locked') && !c.disabled).map(c => c.dataset.part).sort();
  eq(usable, [...START_PARTS].sort());
  eq(cells.filter(c => c.classList.contains('locked') && c.disabled).length, 11);
});

test('바퀴를 톡 → move 자리에 바퀴', async () => {
  const w = await open({ body: 'core', move: 'screw', left: null, right: 'claw' });
  cell(w, 'wheel').click();
  eq(saved().move, 'wheel');
  eq(w.__rl.getProgress().robot.move, 'wheel');
});

test('끌어서 이동 파츠를 팔 자리에 놓으면 진열대로 복귀', async () => {
  const w = await open();
  const before = saved();
  drag(w, cell(w, 'screw'), center(sock(w, 'right')));
  eq(saved(), before);
  ok(!w.document.querySelector('.ghost'), '끌던 파츠가 화면에 남음');
});

test('끌어서 이동 자리에 놓으면 붙고, 팔 자리에 팔 도구도 붙는다', async () => {
  const w = await open();
  drag(w, cell(w, 'screw'), center(sock(w, 'move')));
  eq(saved().move, 'screw');
  drag(w, cell(w, 'lamp'), center(sock(w, 'left')));
  eq(saved(), { body: 'core', move: 'screw', left: 'lamp', right: 'claw' });
});

test('자리 밖에 놓으면 복귀', async () => {
  const w = await open();
  const before = saved();
  const st = w.document.querySelector('#stage').getBoundingClientRect();
  drag(w, cell(w, 'lamp'), { x: st.left + 8, y: st.top + 8 });
  eq(saved(), before);
  ok(!w.document.querySelector('.ghost'), '끌던 파츠가 화면에 남음');
});

test('붙은 집게를 톡 → 떨어짐', async () => {
  const w = await open();
  eq(saved().right, 'claw');
  w.document.querySelector('.piece[data-slot="right"]').click();
  eq(saved().right, null);
  ok(!cell(w, 'claw').classList.contains('on'), '진열대 집게가 아직 장착 표시');
});

test('이동 없이 출동 버튼 → "이동 파츠가 필요해요", 눌러도 랩 그대로', async () => {
  const w = await open({ body: 'core', move: null, left: null, right: 'claw' });
  const go = w.document.querySelector('#go');
  eq(go.textContent.trim(), '이동 파츠가 필요해요');
  go.click();
  eq(w.__rl.launches, []);
  ok(w.document.querySelector('#lab').getClientRects().length > 0, '랩이 사라짐');
  cell(w, 'wheel').click();
  eq(go.textContent.trim(), '출동!');
  go.click();
  eq(w.__rl.launches, ['sea']);
});

// 끌기를 손가락 pid로 시작만 한다(놓지 않음). 돌려준 fire로 이어서 보낸다
function startDrag(w, el, pid) {
  const from = center(el);
  const fire = (type, p) => el.dispatchEvent(new w.PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId: pid, pointerType: 'touch', isPrimary: pid === 1, clientX: p.x, clientY: p.y,
  }));
  fire('pointerdown', from);
  fire('pointermove', { x: from.x + 30, y: from.y + 30 });
  return fire;
}

test('끄는 중에 다른 손가락으로 칸을 톡 해도 로봇은 그대로', async () => {
  const w = await open();
  const before = saved();
  const fire = startDrag(w, cell(w, 'screw'), 1);
  cell(w, 'propeller').click();             // 두 번째 손가락의 톡
  w.document.querySelector('.piece[data-slot="right"]').click();
  eq(saved(), before);
  const st = w.document.querySelector('#stage').getBoundingClientRect();
  fire('pointerup', { x: st.left + 8, y: st.top + 8 });
  eq(saved(), before);
  ok(!w.document.querySelector('.ghost'), '끌던 파츠가 화면에 남음');
});

test('붙은 집게를 끌어 왼팔 자리에 놓으면 옮겨지고, 바깥에 놓으면 떨어진다', async () => {
  const w = await open();
  drag(w, w.document.querySelector('.piece[data-slot="right"]'), center(sock(w, 'left')));
  eq(saved(), { body: 'core', move: 'wheel', left: 'claw', right: null });
  const st = w.document.querySelector('#stage').getBoundingClientRect();
  drag(w, w.document.querySelector('.piece[data-slot="left"]'), { x: st.left + 8, y: st.top + 8 });
  eq(saved(), { body: 'core', move: 'wheel', left: null, right: null });
});

test('끄는 중 pointercancel → 끌던 그림 사라지고 로봇 그대로', async () => {
  const w = await open();
  const before = saved();
  const fire = startDrag(w, cell(w, 'screw'), 1);
  ok(w.document.querySelector('.ghost'), '끌기가 시작되지 않음');
  fire('pointercancel', center(sock(w, 'move')));
  ok(!w.document.querySelector('.ghost'), '끌던 그림이 남음');
  eq(saved(), before);
  cell(w, 'propeller').click();             // 취소 뒤에는 톡이 다시 된다
  eq(saved().move, 'propeller');
});

test('파츠를 처음 집으면 노바가 말풍선으로 설명하고 다 말하면 seen에 저장, 두 번째는 설명 없음', async () => {
  const w = await open();
  const { LINES } = await import('../nova.js');
  const bubble = w.document.querySelector('#nova .bubble');
  cell(w, 'lamp').click();
  await sleep(0);
  eq(bubble.textContent, LINES['part.lamp']);
  ok(w.document.querySelector('#nova').classList.contains('talking'), '빛 고리가 출렁이지 않음');
  for (let i = 0; i < 80 && !w.__rl.getProgress().seen.includes('part.lamp'); i++) await sleep(25);   // 다 말한 뒤 저장
  ok(JSON.parse(localStorage.getItem(KEY)).seen.includes('part.lamp'), 'seen에 저장 안 됨');
  ok(w.__rl.getProgress().seen.includes('part.lamp'));
  const seen = [];
  const mo = new w.MutationObserver(() => seen.push(bubble.textContent));
  mo.observe(bubble, { childList: true, characterData: true, subtree: true });
  w.document.querySelector('.piece[data-part="lamp"]').click();     // 조명을 떼고
  cell(w, 'lamp').click();                                         // 다시 붙인다
  await sleep(50);
  mo.disconnect();
  eq(JSON.parse(localStorage.getItem(KEY)).seen.filter(s => s === 'part.lamp').length, 1);
  ok(!seen.slice(1).includes(LINES['part.lamp']), '두 번째에도 설명함');
});

// 펼친 폴드처럼 거의 네모난 가로 화면에서는 지도 칸이 좁다
test('랩: 어떤 화면에서도 글자가 상자 밖으로 안 나가고 진열대가 안 가려진다', async () => {
  for (const size of [[832, 690], [832, 580], [1092, 984], [700, 560], [1024, 600], [1366, 1024], [812, 375], [750, 832], [375, 812]]) {
    for (const lock of [false, true]) {
      const w = await open(null, { size, lock });
      await w.document.fonts.ready;
      const at = `${size.join('×')}${lock ? ' 잠금' : ''}`, r = s => w.document.querySelector(s).getBoundingClientRect();
      eq(spill(w.document), [], at);
      if (size[0] > size[1] * 1.1) {   // 가로: 팔 도구 진열대는 노바와 [출동!] 사이에 다 보인다
        ok(r('#shelf-arm').bottom <= r('#go').top + 1, `${at} 팔 도구가 [출동!]에 깔림`);
        ok(r('#shelf-arm').top >= r('#nova .orb').bottom - 1, `${at} 팔 도구가 노바에 닿음`);
      }
    }
  }
});

// ── 탐험 화면 ──
test('탐험: 조이스틱을 끌면서 팔 버튼을 누르면 이동과 도구가 둘 다 된다', async () => {
  const w = await openWorld();
  const d = w.document;
  ok(d.querySelector('#lab').hidden && !d.querySelector('#world').hidden, '탐험 화면으로 안 바뀜');
  const stick = d.querySelector('#world .stick'), right = d.querySelector('#world .tool[data-side="right"]');
  ok(d.querySelector('#world .tool[data-side="left"]').hidden, '빈 왼팔 버튼이 보임');
  ok(!right.hidden && right.querySelector('img').src.includes('claw'), '오른팔 버튼에 집게 그림이 없음');
  ok(!d.querySelector('#world .sp').hidden, '바퀴 특수 버튼이 없음');
  const s = w.__rl.world.state, x0 = s.x, y0 = s.y;
  const c = center(stick);
  touch(w, stick, 'pointerdown', 1, c);
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y + 4 });
  await sleep(100);
  touch(w, right, 'pointerdown', 2, center(right));
  touch(w, right, 'pointerup', 2, center(right));
  await sleep(300);
  ok(s.x > x0 + 0.5, `오른쪽으로 안 감 ${x0}→${s.x}`);
  eq(s.y, y0, '8방향: 오른쪽이면 y는 그대로');
  eq(w.__rl.tools, ['right']);
  touch(w, stick, 'pointerup', 1, c);
  await sleep(50);
  const x1 = s.x;
  await sleep(150);
  eq(s.x, x1, '손을 뗐는데 계속 감');
});

test('탐험: 가로→세로로 돌리면 canvas가 새 크기, 로봇은 가운데쯤, 버튼은 아래 띠', async () => {
  const w = await openWorld();
  frame.style.width = '1024px';
  frame.style.height = '1366px';
  await sleep(300);
  const d = w.document, cv = d.querySelector('#world canvas');
  const r = cv.getBoundingClientRect();
  eq([r.width, r.height], [1024, 1366]);
  eq([cv.width, cv.height], [1024, 1366].map(n => Math.round(n * Math.min(2, w.devicePixelRatio || 1))));
  const p = w.__rl.world.robotScreen();
  ok(Math.abs(p.x - 512) <= 1024 * 0.25 && Math.abs(p.y - 683) <= 1366 * 0.25, `로봇이 가운데에서 멂 ${JSON.stringify(p)}`);
  const ctl = [...d.querySelectorAll('#world .stick, #world .tool, #world .sp')].filter(b => !b.hidden);
  eq(ctl.length, 3);
  for (const b of ctl) {
    const br = b.getBoundingClientRect();
    ok(br.top >= 1366 * 0.7 && br.bottom <= 1366, `${b.className} 버튼이 아래 30% 밖 top=${br.top}`);
    ok(br.width >= 64 && br.height >= 64, `${b.className} 버튼이 64px보다 작음`);
  }
});

test('탐험: [랩으로] → 탐험이 멈추고 랩이 다시 보임', async () => {
  const w = await openWorld();
  const d = w.document;
  ok(d.querySelector('#world #nova'), '노바 말풍선이 탐험 화면에 없음');
  d.querySelector('#world .back').click();
  ok(!d.querySelector('#lab').hidden && d.querySelector('#world').hidden, '랩으로 안 돌아옴');
  eq(w.__rl.world, null);
  ok(!d.querySelector('#world .ctl'), '조종 버튼이 남음');
  ok(d.querySelector('#lab #nova'), '노바가 랩으로 안 돌아옴');
});

test('탐험 소리: 화성에 들어가면 바퀴 고리·바람·회오리가 돌고, [랩으로] 누르면 모두 멈춤', async () => {
  const w = await openWorld('mars', 'core,wheel,,claw');
  await waitFor(() => w.__rl.sound().loops.includes('wheel'), 3000, '바퀴 고리가 안 켜짐');
  const s = w.__rl.sound();
  eq(s.ambient, 'mars', '화성 바람이 없음');
  ok(s.loops.includes('devil'), '먼지 회오리 소리가 없음');
  w.document.querySelector('#world .back').click();
  eq(w.__rl.sound().loops, [], '랩에 왔는데 고리가 남음');
  eq(w.__rl.sound().ambient, null, '랩에 왔는데 바람이 남음');
});

test('탐험 소리: 프로펠러는 떠 있기만 해도 고리가 돌고, 소리를 끄면 멈춤', async () => {
  const w = await openWorld('mars', 'core,propeller,,claw');
  await waitFor(() => w.__rl.sound().loops.includes('propeller'), 3000, '프로펠러 고리가 안 켜짐');
  w.__rl.lab.refresh();
  w.document.querySelector('#world .back').click();
  w.document.querySelector('#sound').click();   // 소리 끄기
  ok(w.__rl.getProgress().muted, '소리가 안 꺼짐');
  await w.__rl.enterWorld('mars', { body: 'core', move: 'propeller', left: null, right: null });
  await sleep(200);
  eq(w.__rl.sound().loops, [], '소리를 껐는데 고리가 돎');
  eq(w.__rl.sound().ambient, null);
});

test('탐험: 지도 맨 아래에서도 로봇이 조종 버튼 밑에 숨지 않음(세로 띠, 휴대폰, 가로 조이스틱)', async () => {
  for (const size of [[1024, 1366], [375, 812], [1366, 1024]]) {
    const w = await openWorld('mars', 'core,wheel,,claw', size);
    const s = w.__rl.world.state;
    s.x = 1.5; s.y = s.tiles.length - 0.5;      // 왼쪽 아래 구석(조이스틱 쪽)
    w.__rl.world.resize();
    await sleep(100);
    const d = w.document, p = w.__rl.world.robotScreen();
    const port = size[0] < size[1];
    const top = (port ? d.querySelector('#world .ctl') : d.querySelector('#world .stick')).getBoundingClientRect().top;
    ok(p.y > 0 && p.y < top, `${size}: 로봇 y=${Math.round(p.y)}가 버튼 위(${Math.round(top)})가 아님`);
    ok(p.x > 0 && p.x < size[0], `${size}: 로봇이 화면 밖 x=${p.x}`);
  }
});

test('탐험: enterWorld를 빠르게 두 번 부르면 마지막 것만 열림', async () => {
  const w = await open();
  const a = w.__rl.enterWorld('mars', { body: 'core', move: 'wheel', left: null, right: 'claw' });
  const b = w.__rl.enterWorld('town', { body: 'core', move: 'propeller', left: null, right: 'claw' });
  const [ra, rb] = await Promise.all([a, b]);
  eq(ra, null, '먼저 부른 것이 열림');
  ok(rb && w.__rl.world === rb, '나중 부른 것이 안 열림');
  eq(w.__rl.world.state.region.id, 'town');
  const d = w.document;
  eq(d.querySelectorAll('#world .ctl').length, 1, '조종 버튼이 두 벌');
  eq(d.querySelectorAll('#world .back').length, 1, '랩으로 버튼이 두 개');
});

test('탐험: 상자에 닿으면 바로 기기에 저장되고 노바가 말함, 다시 안 열림', async () => {
  const w = await openWorld('sea', 'core,screw,lamp,claw');
  await noRoamers(w);
  const s = w.__rl.world.state;
  const bubble = w.document.querySelector('#world #nova .bubble'), said = [];
  s.x = 35.5; s.y = 24.6;                    // 깊은 해구 바닥 상자(35,25) 바로 위
  for (let i = 0; i < 40; i++) { await sleep(5); if (bubble.textContent && !said.includes(bubble.textContent)) said.push(bubble.textContent); }
  const saved = JSON.parse(localStorage.getItem(KEY));
  ok(saved.boxes.includes('sea-tough'), `저장 안 됨 ${JSON.stringify(saved.boxes)}`);
  ok(saved.owned.includes('tough'), '튼튼한 몸통이 안 생김');
  ok(w.__rl.getProgress().boxes.includes('sea-tough'));
  ok(!s.boxesLeft.some(b => b.id === 'sea-tough'), '상자가 남음');
  const { LINES } = await import('../nova.js');
  eq(said[0], LINES['box.found']);
  ok(!said.includes(LINES['newpart.tough']), '새 파츠 소개는 랩에 돌아가서 한다');
  await sleep(200);
  eq(JSON.parse(localStorage.getItem(KEY)).boxes.filter(id => id === 'sea-tough').length, 1);
});

test('탐험: 위쪽에 목표 글자(아이패드 24px 이상), 조명 버튼으로 켜짐, 다 이루면 complete 기록', async () => {
  const w = await openWorld('sea', 'core,screw,lamp,claw');
  const d = w.document, g = d.querySelector('#world .goal');
  ok(g && !g.hidden, '목표 글자가 없음');
  ok(g.textContent.includes('빛나는 생물 0/3') && g.textContent.includes('조개'), `목표 글자 ${g.textContent}`);
  ok(parseFloat(w.getComputedStyle(g).fontSize) >= 24, '글자가 작음');
  ok(g.getBoundingClientRect().top < 100, '위쪽이 아님');
  const lamp = d.querySelector('#world .tool[data-side="left"]');
  touch(w, lamp, 'pointerdown', 3, center(lamp));
  touch(w, lamp, 'pointerup', 3, center(lamp));
  const s = w.__rl.world.state;
  eq(s.lampOn, true);
  ok(lamp.classList.contains('lit'), '조명 버튼이 안 켜짐');
  // 생물 셋을 찾은 것으로 하고 조개를 들고 기지로
  for (const id of ['glow1', 'glow2', 'glow3']) s.found.add(id);
  s.x = 3.5; s.y = 4.5;
  s.carrying.push(s.items.find(i => i.id === 'clam'));
  await sleep(100);
  ok(g.textContent.includes('빛나는 생물 3/3'), `목표 글자 ${g.textContent}`);
  const claw = d.querySelector('#world .tool[data-side="right"]');
  touch(w, claw, 'pointerdown', 4, center(claw));
  touch(w, claw, 'pointerup', 4, center(claw));
  await sleep(100);
  eq(w.__rl.completes, ['sea']);
  ok(g.textContent.includes('조개 ✔'), `목표 글자 ${g.textContent}`);
});

test('탐험: 움직이면 바퀴가 구르고, 집게 버튼을 누르면 집게가 쥐고, 조명을 켜면 렌즈가 빛난다', async () => {
  const w = await openWorld('mars', 'core,wheel,lamp,claw');
  const d = w.document, W = w.__rl.world, m = W.motion;
  ok(m && m.roll === 0 && !m.grab, '처음부터 굴러감');
  const stick = d.querySelector('#world .stick'), c = center(stick);
  touch(w, stick, 'pointerdown', 1, c);
  touch(w, stick, 'pointermove', 1, { x: c.x + 90, y: c.y });
  await sleep(250);
  touch(w, stick, 'pointerup', 1, c);
  ok(m.roll > 0.2, '오른쪽으로 갔는데 바퀴가 안 구름 ' + m.roll);
  const claw = d.querySelector('#world .tool[data-side="right"]'), lamp = d.querySelector('#world .tool[data-side="left"]');
  touch(w, claw, 'pointerdown', 2, center(claw));
  touch(w, claw, 'pointerup', 2, center(claw));
  ok(m.grab && m.grab.side === 'right', '집게가 안 쥠');
  touch(w, lamp, 'pointerdown', 3, center(lamp));
  touch(w, lamp, 'pointerup', 3, center(lamp));
  await sleep(500);
  ok(!m.grab, '집게가 제자리로 안 돌아옴');
  ok(m.glow > 0.8, '조명을 켰는데 렌즈가 안 빛남 ' + m.glow);
});

test('탐험 연출: 이벤트를 받으면 fx가 알갱이를 내고 1.5초 뒤 다 사라진다, 배경 생명이 있다', async () => {
  const w = await openWorld('town', 'core,wheel,laser,water');
  const W = w.__rl.world, s = W.state;
  ok(W.fx.critters().length >= 3, '배경 생명 없음');
  W.fire([{ type: 'land' }, { type: 'tool', part: 'laser', to: [s.x + 3, s.y] }, { type: 'firework', x: s.x + 2, y: s.y - 1 }, { type: 'fun', kind: 'ramp' }]);
  ok(W.fx.count() > 40, `알갱이 ${W.fx.count()}`);
  await sleep(1700);
  eq(W.fx.count(), 0, '1.5초 뒤에도 남음');
  eq(W.fx.pose().rot, 0, '공중제비가 안 끝남');
});

test('탐험: 연출이 오류를 내도 화면은 계속 돌고 complete는 앱에 전해진다', async () => {
  const w = await openWorld('town', 'core,wheel,claw,lamp');
  const W = w.__rl.world, s = W.state;
  const boom = () => { throw new Error('연출 고장(일부러)'); };
  W.fx.spawn = boom; W.fx.update = boom; W.fx.draw = boom; W.fx.pose = boom;
  const t0 = s.t;
  W.fire([{ type: 'land' }, { type: 'complete' }]);
  await sleep(250);
  ok(s.t > t0 + 0.05, `프레임이 멈춤 ${t0} → ${s.t}`);
  eq(w.__rl.completes, ['town']);
});
