// 실제 키 입력으로 한 판을 끝까지 달리는 브라우저 시험.
// PART=menu | shop | lose | win | hard 로 나눠 동시에 돌릴 수 있다. (없으면 전부 차례로)
// 실행: PART=menu node ~/.claude/skills/dev-webgame-browser-test/scripts/tool.mjs run tests/play.mjs --site . --base /game-teenieping-runner/ --out test-results/menu
import fs from 'node:fs';
const E = 'window.TeeniepingRunner.engine';
const U = 'window.TeeniepingRunner.userDb.getActiveUser()';

const part = (name) => !process.env.PART || process.env.PART === name;

export default async (t) => {
  const CODES = { ArrowLeft: 37, ArrowRight: 39 };
  let held = null;
  const hold = async (k) => {
    if (held === k) return;
    const send = (type, key) => t.cdp.send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: CODES[key] });
    if (held) await send('keyUp', held);
    held = k;
    if (k) await send('keyDown', k);
  };
  // goal: 'win'이면 좋은 문과 별사탕, 'lose'면 나쁜 문을 고른다.
  const read = (goal) => t.js(`(() => {
    const e = ${E}, D = window.TeeniepingRunner.DifficultyManager;
    const g = e.gates.find(v => !v.passed), z = e.playerZ;
    let want = 0;
    if (g) {
      const l = D.evaluateGate(e.crowdCount, g.left.op, g.left.val), r = D.evaluateGate(e.crowdCount, g.right.op, g.right.val);
      const side = ((l > r) === ${goal === 'win'}) ? -2.2 : 2.2;
      want = side;
      const o = e.obstacles.find(v => v.position.z > z - 1.5 && v.position.z < z + 14 && !v.userData.hit);
      const c = e.pickups.find(v => !v.taken && v.mesh.position.z > z && v.mesh.position.z < z + 12);
      if (g.z - z > 12) {
        if (o && ${goal === 'win'}) want = o.userData.type === 'hammer' ? 3.2 : (-o.position.x > 0 ? -3 : 3);
        else if (c) want = -c.mesh.position.x;
      }
    }
    return { state: e.state, x: e.playerX, want, n: e.crowdCount, z, stair: e.stairIndex, cs: e.cinematicStage, ct: e.cinematicTimer,
      crowdY: e.crowdManager.crowdGroup.position.y, fever: e.feverTime, candy: e.candyCount, shield: e.hasShield, magnet: e.magnetTime, hits: e.hits,
      obs: e.obstacles.some(v => v.position.z > z + 4 && v.position.z < z + 11) };
  })()`);
  const run = async (goal, on = {}) => {
    const seen = {};
    const once = async (name, cond, fn) => { if (cond && !seen[name]) { seen[name] = true; await fn(); } };
    const end = Date.now() + 150000;
    while (Date.now() < end) {
      const s = await read(goal);
      if (s.state === 'RUNNING') await hold(Math.abs(s.want - s.x) < 0.35 ? null : (s.want < s.x ? 'ArrowLeft' : 'ArrowRight'));
      else await hold(null);
      if (on.each) await on.each(s, once);
      if (await t.visible('#modal-result')) break;
      await t.sleep(25);
    }
    await hold(null);
    return seen;
  };

  await t.setDevice('phone');
  await t.goto();
  await t.sleep(600);
  if (part('menu')) {
  await t.shot('lobby', '로비');
  await t.check('로비가 스크롤 없이 들어감', await t.js('(()=>{const l=document.querySelector("#screen-lobby");return l.scrollHeight<=l.clientHeight+1&&l.scrollWidth<=l.clientWidth})()'));

  // 모든 연령·스테이지에서 최선 경로가 정상까지 이어지는지 (읽기 전용 계산)
  const bad = await t.js(`(() => {
    const D = window.TeeniepingRunner.DifficultyManager; let bad = 0;
    for (const age of [6, 9, 12, 15]) for (let st = 1; st <= 6; st++) for (let k = 0; k < 400; k++) {
      let c = 1, dead = false;
      for (const g of D.generateValidatedTrackGates(age, st)) {
        c = Math.max(D.evaluateGate(c, g.left.op, g.left.val), D.evaluateGate(c, g.right.op, g.right.val));
        if (c < 1) dead = true;
      }
      const cfg = D.getConfig(age, st);
      if (dead || c <= cfg.stairCostPerStep * cfg.stairStepsCount) bad++;
    }
    return bad;
  })()`);
  await t.check('승리 경로 9600판 모두 보장', bad === 0);

  // 문 색: 7세 이하는 파랑·빨강, 8세 이상은 색·하트로 정답을 알 수 없는 무지개 색
  const colors = await t.js(`(() => {
    const D = window.TeeniepingRunner.DifficultyManager;
    const pos = (s) => s.op === '+' || s.op === '*';
    const stat = (age, st) => {
      const by = {}; let mixed = 0, n = 0, tell = 0, plus = 0;
      for (let k = 0; k < 1000; k++) for (const p of D.generateValidatedTrackGates(age, st)) {
        const y = D.pickGateStyle(age, p); n++;
        if (y.mixed) { mixed++; if (y.left.color === y.right.color || y.left.heart !== y.right.heart) tell++; }
        for (const s of ['left', 'right']) { const c = '#' + y[s].color.toString(16).padStart(6, '0'); const b = by[c] = by[c] || [0, 0]; b[0]++; if (pos(p[s])) { b[1]++; plus++; } }
      }
      const base = plus / (n * 2);
      return { mix: mixed / n, tell, plusRate: Object.fromEntries(Object.entries(by).map(([c, b]) => [c, b[1] / b[0]])), bias: Math.max(...Object.values(by).map(b => Math.abs(b[1] / b[0] - base))) };
    };
    const ramp = (age) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(st => { const c = D.getConfig(age, st); return { v: c.forwardSpeed, n: c.gatePairsCount }; });
    return { kids: [[5, 1], [7, 1], [7, 6]].map(a => stat(...a)), older: [[8, 1], [9, 5], [12, 1], [15, 9]].map(a => stat(...a)), ramps: [8, 12, 15].map(ramp) };
  })()`);
  await t.check('7세 이하는 더하기 파랑·빼기 빨강', colors.kids.every(c => c.mix === 0 && JSON.stringify(Object.entries(c.plusRate).sort()) === '[["#4fc3f7",1],["#ff7f98",0]]'));
  await t.check('8세 이상은 색으로 정답을 알 수 없음', colors.older.every(c => c.mix === 1 && c.tell === 0 && c.bias < 0.05));
  await t.check('8세 이상 짝수 스테이지는 속도, 홀수는 문 간격', colors.ramps.every(r => r.slice(1).every((c, i) => {
    const p = r[i], st = i + 2;
    if (st > 9) return c.v === p.v && c.n === p.n;
    return st % 2 === 0 ? c.v > p.v && c.n === p.n : c.v === p.v && c.n === p.n + 1;
  })));

  // design/design.md에 적힌 색이 실제 코드와 같은지
  const doc = fs.readFileSync('design/design.md', 'utf8');
  const src = ['js/app.bundle.js', 'css/style.css'].map(f => fs.readFileSync(f, 'utf8')).join('\n').toLowerCase();
  const hexes = [...new Set(doc.toLowerCase().match(/#[0-9a-f]{6}/g))];
  const lost = hexes.filter(h => !src.includes(h) && !src.includes('0x' + h.slice(1)));
  if (lost.length) console.error('코드에 없는 색', lost);
  const table = [...doc.matchAll(/^\| (빨강|주황|노랑|초록|파랑|남색|보라) \| `(#[0-9a-f]{6})`/gm)].map(m => m[2]).sort();
  await t.check('design.md 색이 코드와 같음', hexes.length > 30 && !lost.length && colors.older.every(c => JSON.stringify(Object.keys(c.plusRate).sort()) === JSON.stringify(table)));

  // 선물
  const g0 = await t.js(`${U}.gold`);
  await t.press('#btn-gift');
  await t.check('선물 골드 +100', (await t.js(`${U}.gold`)) === g0 + 100);
  await t.check('선물 버튼 사라짐', !(await t.visible('#btn-gift')));

  // 상점: 머리·의상 구매
  await t.press('#btn-open-shop');
  await t.sleep(300);
  await t.press('.shop-tab:nth-child(2)');
  await t.press('.shop-item-card:nth-child(3) .btn-item-action');
  await t.check('포니테일 장착', (await t.js(`${U}.customization.hairStyle`)) === 'hair_ponytail');
  await t.press('.shop-tab:nth-child(3)');
  await t.press('.shop-item-card:nth-child(3) .btn-item-action');
  await t.check('망토 장착', (await t.js(`${U}.customization.outfit`)) === 'outfit_cape');
  await t.press('.shop-item-card:nth-child(4) .btn-item-action');
  await t.check('돈이 모자라면 안내', (await t.text('#toast')).includes('부족'));
  await t.shot('shop', '상점');
  await t.press('#btn-close-shop');

  // 일시정지 → 로비
  await t.press('#btn-play');
  await t.waitFor(`${E}.state==='RUNNING'`);
  await t.check('친구 1명으로 시작', (await t.text('#hud-crowd-count')) === '1');
  await t.sleep(700);
  await t.shot('start', '출발');
  await hold('ArrowLeft'); await t.sleep(350); await hold(null);
  await t.check('왼쪽 이동', (await t.js(`${E}.playerX`)) < -0.5);
  if (t.device.touch) {
    const x0 = await t.js(`${E}.playerX`);
    const touch = (type, pts) => t.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    await touch('touchStart', [{ x: 150, y: 500, id: 1 }]);
    await touch('touchMove', [{ x: 270, y: 500, id: 1 }]);
    await t.sleep(300);
    await touch('touchEnd', []);
    await t.check('드래그로 오른쪽 이동', (await t.js(`${E}.playerX`)) > x0 + 1);
  }
  await t.press('#btn-pause-game');
  const z0 = await t.js(`${E}.playerZ`);
  await t.sleep(300);
  await t.check('일시정지 중 멈춤', (await t.js(`${E}.playerZ`)) === z0);
  await t.shot('pause', '일시정지');
  const before = await t.js(`JSON.stringify([${U}.gold, ${U}.totalRuns])`);
  await t.press('#btn-pause-lobby');
  await t.sleep(2500);
  await t.check('로비로 나가면 게임이 멈춤', (await t.js(`${E}.state`)) === 'READY' && !(await t.visible('#modal-result')));
  await t.check('재화 그대로', (await t.js(`JSON.stringify([${U}.gold, ${U}.totalRuns])`)) === before);

  }

  // 상점: 종류마다 20개 넘게 팔고, 산 것이 3D 모습에 보이는지
  if (part('shop')) {
    const S = 'window.TeeniepingRunner.ShopCatalog';
    const shop = await t.js(`(() => {
      const by = {}; for (const i of ${S}) (by[i.category] = by[i.category] || []).push(i);
      return { sale: Object.values(by).map(l => l.filter(i => !i.isDefault && i.price > 0).length),
        ids: new Set(${S}.map(i => i.id)).size === ${S}.length,
        looks: Object.values(by).every(l => new Set(l.map(i => JSON.stringify(i.style))).size === l.length && new Set(l.map(i => i.name)).size === l.length),
        old: ['gender_boy','gender_girl','skin_peach','skin_lemon','skin_rose','skin_obsidian','hair_spiky','hair_ponytail','hair_cap','outfit_hoodie','outfit_cape','outfit_royal','acc_glasses','acc_headphone','acc_crown','aura_spark','aura_hearts','aura_starlight'].every(id => ${S}.some(i => i.id === id)) };
    })()`);
    console.error(JSON.stringify(shop));
    await t.check('6종류 모두 20개 이상 판매', shop.sale.length === 6 && shop.sale.every(n => n >= 20));
    await t.check('상품이 서로 다르고 예전 상품도 그대로', shop.ids && shop.looks && shop.old);

    await t.js(`window.TeeniepingRunner.userDb.addCurrency(${U}.id, 99999, 999)`);
    await t.press('#btn-open-shop');
    for (let tab = 1; tab <= 6; tab++) {
      await t.press(`.shop-tab:nth-child(${tab})`);
      // 그림이 다 그려질 때까지 기다린 뒤, 비어 있거나 똑같은 그림이 없는지 본다
      await t.waitFor(`[...document.querySelectorAll('.item-thumb')].every(c => c.getContext('2d').getImageData(88, 88, 1, 1).data[3] > 0)`, { timeout: 15000 });
      await t.shot(`shop${tab}`);
      await t.check(`${tab}번 탭 그림이 모두 다름`, await t.js(`(()=>{const l=[...document.querySelectorAll('.item-thumb')].map(c=>c.toDataURL());return new Set(l).size===l.length})()`));
      const last = await t.js(`(()=>{const g=document.querySelector('#shop-items-grid');g.scrollTop=1e6;const c=${S}.filter(i=>i.category===${S}.find(j=>j.name===g.querySelector('.item-name').textContent).category).pop();return {id:c.id,cat:c.category,top:g.scrollTop}})()`);
      await t.press('.shop-item-card:last-child .btn-item-action');
      await t.check(`${last.id} 구매·장착`, await t.js(`${U}.customization['${last.cat}']==='${last.id}'&&${U}.inventory.includes('${last.id}')`));
      await t.check('산 뒤에도 보던 자리 그대로', Math.abs((await t.js(`document.querySelector('#shop-items-grid').scrollTop`)) - last.top) < 3);
    }
    await t.sleep(500);
    await t.shot('shop-all', '마지막 상품 모두 장착');
    await t.press('#btn-close-shop');
    await t.reload();
    await t.sleep(500);
    await t.press('#btn-play');
    await t.sleep(900);
    await t.check('게임 속 캐릭터에 반영', await t.js(`(()=>{const l=${E}.crowdManager.kit.look,o=${S},g=(c)=>JSON.stringify(o.filter(i=>i.category===c).pop().style);return JSON.stringify(l.hair)===g('hairStyle')&&JSON.stringify(l.outfit)===g('outfit')&&JSON.stringify(l.accessory)===g('accessory')&&JSON.stringify(l.body)===g('gender')&&JSON.stringify(l.aura)===g('aura')&&l.color===o.filter(i=>i.category==='skinTone').pop().style.color})()`));
    await t.check('장식이 많아도 캐릭터 하나가 32조각 이하', await t.js(`(()=>{let n=0;${E}.crowdManager.pool[0].traverse(o=>{if(o.isMesh)n++});return n<=32})()`));
    await t.shot('shop-run', '꾸민 채로 달리기');
    await t.press('#btn-pause-game');
    await t.press('#btn-pause-lobby');
    if (process.env.PART === 'shop') return;
  }

  // 일부러 지기
  if (part('lose')) {
  const r0 = await t.js(`${U}.totalRuns`);
  await t.press('#btn-play');
  await run('lose');
  await t.sleep(1800);
  await t.check('지면 플레이 기록 1번만', (await t.js(`${U}.totalRuns`)) === r0 + 1);
  await t.shot('lose', '실패 결과');

  await t.press('#btn-retry');
  await t.check('다시 하기 초기화', (await t.js(`${E}.crowdCount===1&&${E}.candyCount===0&&${E}.playerZ<3`)));
  await t.press('#btn-pause-game');
  await t.press('#btn-pause-lobby');
  }

  // PART=hard AGE=9 STAGE=9: 높은 단계를 끝까지 달려 본다. (나이와 스테이지는 저장소에 미리 넣는다)
  if (process.env.PART === 'hard') {
    const age = Number(process.env.AGE || 9), stage = Number(process.env.STAGE || 9);
    await t.js(`(()=>{const k='hyper_run_users_v1';const d=JSON.parse(localStorage.getItem(k));const x=Object.values(d)[0];x.currentStage=${stage};x.age=${age};localStorage.setItem(k,JSON.stringify(d))})()`);
    await t.reload();
    await t.sleep(500);
    await t.press('#btn-play');
    await t.sleep(350);
    await t.shot('hard-start', '출발 안내');
    await t.check('실제 문 색이 무지개', await t.js(`${E}.age===${age}&&${E}.stage===${stage}&&${E}.gates.every(g=>g.style.mixed&&g.meshGroup.children[0].children[0].material.color.getHex()===g.style.left.color&&g.meshGroup.children[1].children[0].material.color.getHex()===g.style.right.color)`));
    await run('win', { each: async (s, once) => {
      await once('mid', s.state === 'RUNNING' && s.z > 90, () => t.shot('hard-mid', '중간'));
      await once('stair', s.state === 'STAIR_PHASE' && s.stair === 3, () => t.shot('hard-stair', '계단'));
    } });
    const r = await t.js(`(()=>{const e=${E};return {state:e.state,n:e.crowdCount,hits:e.hits,stair:e.stairIndex,sec:e.runTimer}})()`);
    console.error(JSON.stringify({ age, stage, ...r }));
    await t.check('높은 단계도 정상 도달', r.stair === 7 && r.state === 'VICTORY');
    return;
  }

  // 정상까지
  if (!part('win')) return;
  await t.press('#btn-play');
  let hero = null, stairY = null, walkY = null, crownGap = null, maxHud = 0;
  const seen = await run('win', { each: async (s, once) => {
    maxHud = Math.max(maxHud, s.candy);
    await once('obstacle', s.obs && s.n > 5, () => t.shot('obstacle', '장애물'));
    await once('fever', s.fever > 1, () => t.shot('fever', '피버'));
    await once('crowd', s.state === 'RUNNING' && s.z > 330, () => t.shot('crowd', '군단'));
    await once('stair', s.state === 'STAIR_PHASE' && s.stair === 3, async () => { stairY = s.crowdY; await t.shot('stair', '계단'); });
    await once('walk', s.cs === 1 && s.ct > 0.6, async () => { walkY = s.crowdY; await t.shot('walk', '행진'); });
    await once('crownfly', s.cs === 2 && s.ct > 1.5 && s.ct < 1.7, () => t.shot('crownfly', '왕관 비행'));
    if (s.cs === 2 && s.ct > 0.9 && s.ct < 1.7) crownGap = await t.js(`(()=>{const e=${E};const a=e.floatingCrown.getWorldPosition(e.camera.position.clone());const b=e.crowdManager.pool[0].userData.headPivot.getWorldPosition(e.camera.position.clone());return a.distanceTo(b)})()`);
    await once('finale', s.cs === 2 && s.ct > 2.6, async () => {
      hero = await t.js(`(()=>{const p=${E}.crowdManager.pool,on=p.filter(m=>m.visible);return {crown:p.filter(m=>m.userData.crownMesh&&m.userData.crownMesh.visible).map(m=>p.indexOf(m)),front:on.slice(1).every(m=>m.position.z<p[0].position.z),lead:p[0].scale.x,friends:[...new Set(on.slice(1).map(m=>m.scale.x.toFixed(3)))]}})()`);
      await t.shot('finale', '피날레');
    });
  } });
  const end = await t.js(`(()=>{const e=${E};return {state:e.state,n:e.crowdCount,hits:e.hits,candy:e.candyCount,stair:e.stairIndex}})()`);
  console.error(JSON.stringify({ end, stairY, walkY, crownGap, seen }));
  await t.sleep(900);
  await t.shot('result', '결과');
  await t.check('피버 발동', !!seen.fever);
  await t.check('계단 위에 서 있음', stairY > 2);
  if (end.stair === 7) {
    await t.check('정상 위를 걸음', walkY > 5.5);
    await t.check('왕관이 머리로 감', crownGap !== null && crownGap < 2);
    await t.check('왕관은 맨 앞의 주인공만 씀', !!hero && JSON.stringify(hero.crown) === '[0]' && hero.front);
    await t.check('친구는 주인공의 2/3 크기', !!hero && hero.lead === 1 && hero.friends.every(v => v === '0.667'));
    await t.check('별점 저장', (await t.js(`(${U}.stars||{})[1]`)) >= 1);
    await t.press('#btn-next-stage');
    await t.waitFor(`${E}.state==='RUNNING'&&${E}.stage===2`);
    await t.sleep(900);
    await t.shot('stage2', '2단계 테마');
  } else await t.check('정상 도달', false);
};
