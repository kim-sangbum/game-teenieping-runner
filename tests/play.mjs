// 실제 키 입력으로 한 판을 끝까지 달리는 브라우저 시험.
// PART=menu | lose | win 으로 나눠 동시에 돌릴 수 있다. (없으면 전부 차례로)
// 실행: PART=menu node ~/.claude/skills/dev-webgame-browser-test/scripts/tool.mjs run tests/play.mjs --site . --base /game-teenieping-runner/ --out test-results/menu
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
    const end = Date.now() + 110000;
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

  // 문 색: 낮은 단계는 색으로 구분되고, 높은 단계는 색·하트로 정답을 알 수 없어야 한다
  const colors = await t.js(`(() => {
    const D = window.TeeniepingRunner.DifficultyManager;
    const pos = (s) => s.op === '+' || s.op === '*';
    const stat = (age, st) => {
      const by = {}; let mixed = 0, n = 0, same = 0, heartTell = 0, plus = 0;
      for (let k = 0; k < 1500; k++) for (const p of D.generateValidatedTrackGates(age, st)) {
        const y = D.pickGateStyle(age, st, p); n++;
        if (y.mixed) { mixed++; if (y.left.color === y.right.color) same++; if (y.left.heart !== y.right.heart) heartTell++; }
        for (const s of ['left', 'right']) { const b = by[y[s].color] = by[y[s].color] || [0, 0]; b[0]++; if (pos(p[s])) { b[1]++; plus++; } }
      }
      const base = plus / (n * 2);
      return { mix: mixed / n, same, heartTell, colors: Object.keys(by).length, bias: Math.max(...Object.values(by).map(b => Math.abs(b[1] / b[0] - base))) };
    };
    return { kid1: stat(7, 1), kid2: stat(7, 2), kid4: stat(7, 4), jr1: stat(9, 1), mid1: stat(12, 1), pro1: stat(15, 1) };
  })()`);
  console.error(JSON.stringify(colors));
  await t.check('7세 1스테이지는 두 색 그대로', colors.kid1.mix === 0 && colors.kid1.colors === 2);
  await t.check('단계가 오를수록 더 섞임', Math.abs(colors.kid2.mix - 0.35) < 0.03 && colors.kid4.mix === 1 && Math.abs(colors.jr1.mix - 0.5) < 0.03);
  await t.check('다 섞이면 색으로 정답을 알 수 없음', [colors.kid4, colors.mid1, colors.pro1].every(c => c.colors === 7 && c.bias < 0.04 && c.same === 0 && c.heartTell === 0));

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

  // 정상까지
  if (!part('win')) return;
  await t.press('#btn-play');
  let stairY = null, walkY = null, crownGap = null, maxHud = 0;
  const seen = await run('win', { each: async (s, once) => {
    maxHud = Math.max(maxHud, s.candy);
    await once('obstacle', s.obs && s.n > 5, () => t.shot('obstacle', '장애물'));
    await once('fever', s.fever > 1, () => t.shot('fever', '피버'));
    await once('crowd', s.state === 'RUNNING' && s.z > 330, () => t.shot('crowd', '군단'));
    await once('stair', s.state === 'STAIR_PHASE' && s.stair === 3, async () => { stairY = s.crowdY; await t.shot('stair', '계단'); });
    await once('walk', s.cs === 1 && s.ct > 0.6, async () => { walkY = s.crowdY; await t.shot('walk', '행진'); });
    await once('crownfly', s.cs === 2 && s.ct > 1.5 && s.ct < 1.7, () => t.shot('crownfly', '왕관 비행'));
    if (s.cs === 2 && s.ct > 0.9 && s.ct < 1.7) crownGap = await t.js(`(()=>{const e=${E};const a=e.floatingCrown.getWorldPosition(e.camera.position.clone());const b=e.crowdManager.pool[0].userData.headPivot.getWorldPosition(e.camera.position.clone());return a.distanceTo(b)})()`);
    await once('finale', s.cs === 2 && s.ct > 2.2, () => t.shot('finale', '피날레'));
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
    await t.check('별점 저장', (await t.js(`(${U}.stars||{})[1]`)) >= 1);
    await t.press('#btn-next-stage');
    await t.waitFor(`${E}.state==='RUNNING'&&${E}.stage===2`);
    await t.sleep(900);
    await t.shot('stage2', '2단계 테마');
  } else await t.check('정상 도달', false);
};
