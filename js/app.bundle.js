/**
 * app.bundle.js (3D High-Quality Edition)
 * 
 * - Three.js WebGL 3D 엔진 기반 러닝 게임
 * - 파스텔 3D 트랙(테마 4종), 사칙연산 게이트, 별사탕·보호막·자석·무지개 피버
 * - 4종 3D 장애물: 망치, 회전 톱니, 가시밭, 싱크홀
 * - 실제 입체 구조 3D 계단 (Staircase)
 * - 최종 계단 도착 시 '가로(사이드뷰) 시점 전환' 및 '왼쪽에서 오른쪽으로 걸어가 보물상자를 여는 극적 연출'
 * - 숫자 폭증 방지 & 뺄셈/나눗셈 적극 도입
 * - 키보드 화살표 키 + 마우스/터치 드래그 완벽 하이브리드 지원
 */

(function () {
  'use strict';

  const THREE = window.THREE;
  if (!THREE) {
    console.warn('Three.js library is not detected yet.');
  }

  // ============================================================
  // 1. CustomizationSchema
  // ============================================================
  const CustomizationCategory = {
    GENDER: 'gender',
    SKIN_TONE: 'skinTone',
    HAIR_STYLE: 'hairStyle',
    OUTFIT: 'outfit',
    ACCESSORY: 'accessory',
    AURA: 'aura'
  };

  const ShopCatalog = [
    { id: 'gender_neutral', category: CustomizationCategory.GENDER, name: '기본 요정', description: '동글동글 기본 드레스', priceType: 'gold', price: 0, isDefault: true, icon: '🧚' },
    { id: 'gender_boy', category: CustomizationCategory.GENDER, name: '씩씩한 바지', description: '활기찬 반바지 스타일', priceType: 'gold', price: 100, isDefault: false, icon: '🩳' },
    { id: 'gender_girl', category: CustomizationCategory.GENDER, name: '풍성한 드레스', description: '퍼지는 치마와 머리 리본', priceType: 'gold', price: 100, isDefault: false, icon: '👗' },

    { id: 'skin_default', category: CustomizationCategory.SKIN_TONE, name: '하츄핑 핑크', description: '하츄핑 시그니처 핑크', priceType: 'gold', price: 0, isDefault: true, color: '#ff9ebb' },
    { id: 'skin_peach', category: CustomizationCategory.SKIN_TONE, name: '조아핑 피치', description: '따뜻한 살구빛 컬러', priceType: 'gold', price: 150, isDefault: false, color: '#ffcba4' },
    { id: 'skin_lemon', category: CustomizationCategory.SKIN_TONE, name: '방글핑 옐로우', description: '빛나는 레몬 컬러', priceType: 'gold', price: 200, isDefault: false, color: '#ffe066' },
    { id: 'skin_rose', category: CustomizationCategory.SKIN_TONE, name: '믿어핑 로즈', description: '화사한 로즈빛 컬러', priceType: 'gold', price: 250, isDefault: false, color: '#ff4b8b' },
    { id: 'skin_obsidian', category: CustomizationCategory.SKIN_TONE, name: '매지컬 라벤더', description: '신비로운 연보라 컬러', priceType: 'gem', price: 5, isDefault: false, color: '#b79cf0' },

    { id: 'hair_basic', category: CustomizationCategory.HAIR_STYLE, name: '기본 머리', description: '귀여운 요정 귀', priceType: 'gold', price: 0, isDefault: true, icon: '🐰' },
    { id: 'hair_spiky', category: CustomizationCategory.HAIR_STYLE, name: '스파이키 숏', description: '날렵한 뾰족머리', priceType: 'gold', price: 300, isDefault: false, icon: '⚡' },
    { id: 'hair_ponytail', category: CustomizationCategory.HAIR_STYLE, name: '하이 포니테일', description: '찰랑이는 포니테일', priceType: 'gold', price: 350, isDefault: false, icon: '👱‍♀️' },
    { id: 'hair_cap', category: CustomizationCategory.HAIR_STYLE, name: '스트릿 스냅백', description: '힙스터 모자', priceType: 'gem', price: 8, isDefault: false, icon: '🧢' },

    { id: 'outfit_runner', category: CustomizationCategory.OUTFIT, name: '기본 요정 옷', description: '피부색과 어울리는 옷', priceType: 'gold', price: 0, isDefault: true, icon: '🎽' },
    { id: 'outfit_hoodie', category: CustomizationCategory.OUTFIT, name: '민트 후드티', description: '포근한 민트색 후드', priceType: 'gold', price: 400, isDefault: false, icon: '🧥' },
    { id: 'outfit_cape', category: CustomizationCategory.OUTFIT, name: '영웅의 망토', description: '히어로 망토', priceType: 'gem', price: 10, isDefault: false, icon: '🦸' },
    { id: 'outfit_royal', category: CustomizationCategory.OUTFIT, name: '로열 가디언 코트', description: '최고급 골드 코트', priceType: 'gem', price: 20, isDefault: false, icon: '👑' },

    { id: 'acc_none', category: CustomizationCategory.ACCESSORY, name: '장착 안 함', description: '가벼운 몸 상태', priceType: 'gold', price: 0, isDefault: true, icon: '❌' },
    { id: 'acc_glasses', category: CustomizationCategory.ACCESSORY, name: '쿨 선글라스', description: '힙한 안경', priceType: 'gold', price: 250, isDefault: false, icon: '🕶️' },
    { id: 'acc_headphone', category: CustomizationCategory.ACCESSORY, name: '무선 헤드셋', description: '신나는 비트 사운드', priceType: 'gold', price: 350, isDefault: false, icon: '🎧' },
    { id: 'acc_crown', category: CustomizationCategory.ACCESSORY, name: '골드 크라운', description: '챔피언 왕관', priceType: 'gem', price: 15, isDefault: false, icon: '👑' },

    { id: 'aura_none', category: CustomizationCategory.AURA, name: '오라 없음', description: '기본 상태', priceType: 'gold', price: 0, isDefault: true, icon: '⚪' },
    { id: 'aura_spark', category: CustomizationCategory.AURA, name: '번개 스파크', description: '전기 불꽃 효과', priceType: 'gold', price: 500, isDefault: false, icon: '⚡' },
    { id: 'aura_hearts', category: CustomizationCategory.AURA, name: '러브 하트 빔', description: '하트 이펙트', priceType: 'gold', price: 500, isDefault: false, icon: '💖' },
    { id: 'aura_starlight', category: CustomizationCategory.AURA, name: '스타라이트 갤럭시', description: '우주 별빛 효과', priceType: 'gem', price: 25, isDefault: false, icon: '✨' }
  ];

  function createDefaultCustomization() {
    return {
      [CustomizationCategory.GENDER]: 'gender_neutral',
      [CustomizationCategory.SKIN_TONE]: 'skin_default',
      [CustomizationCategory.HAIR_STYLE]: 'hair_basic',
      [CustomizationCategory.OUTFIT]: 'outfit_runner',
      [CustomizationCategory.ACCESSORY]: 'acc_none',
      [CustomizationCategory.AURA]: 'aura_none'
    };
  }

  function createDefaultInventory() {
    return ShopCatalog.filter(i => i.isDefault).map(i => i.id);
  }

  function getItemById(id) {
    return ShopCatalog.find(i => i.id === id) || null;
  }

  // ============================================================
  // 2. UserDatabase
  // ============================================================
  const STORAGE_KEY_USERS = 'hyper_run_users_v1';
  const STORAGE_KEY_ACTIVE_USER = 'hyper_run_active_user_id_v1';

  class UserDatabase {
    constructor() {
      this.users = this._loadUsers();
      this.activeUserId = this._loadActiveUserId();
    }

    _loadUsers() {
      try {
        const data = localStorage.getItem(STORAGE_KEY_USERS);
        const parsed = data ? JSON.parse(data) : {};
        return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    _saveUsers() {
      try {
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(this.users));
      } catch (e) { }
    }

    _loadActiveUserId() {
      try {
        return localStorage.getItem(STORAGE_KEY_ACTIVE_USER) || null;
      } catch (e) {
        return null;
      }
    }

    _saveActiveUserId(id) {
      this.activeUserId = id;
      try {
        if (id) localStorage.setItem(STORAGE_KEY_ACTIVE_USER, id);
        else localStorage.removeItem(STORAGE_KEY_ACTIVE_USER);
      } catch (e) { }
    }

    getAllUsers() {
      return Object.values(this.users);
    }

    getActiveUser() {
      if (!this.activeUserId || !this.users[this.activeUserId]) return null;
      return this.users[this.activeUserId];
    }

    createUser(username, age) {
      const trimmed = (username || '').trim();
      if (!trimmed) throw new Error('이름을 입력해 주세요.');
      const parsedAge = parseInt(age, 10);
      if (isNaN(parsedAge) || parsedAge < 3 || parsedAge > 100) {
        throw new Error('나이를 3세부터 100세 사이로 입력해 주세요.');
      }

      const userId = 'u_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      const newUser = {
        id: userId,
        name: trimmed,
        age: parsedAge,
        gold: 500,
        gems: 10,
        highScore: 0,
        currentStage: 1,
        totalRuns: 0,
        customization: createDefaultCustomization(),
        inventory: createDefaultInventory(),
        createdAt: Date.now(),
        lastLoginAt: Date.now()
      };

      this.users[userId] = newUser;
      this._saveUsers();
      this.login(userId);
      return newUser;
    }

    login(userId) {
      if (!this.users[userId]) throw new Error('존재하지 않는 유저입니다.');
      this.users[userId].lastLoginAt = Date.now();
      this._saveActiveUserId(userId);
      this._saveUsers();
      return this.users[userId];
    }

    updateAge(userId, newAge) {
      const user = this.users[userId];
      if (!user) return null;
      const parsed = parseInt(newAge, 10);
      if (!isNaN(parsed) && parsed >= 3) {
        user.age = parsed;
        this._saveUsers();
      }
      return user;
    }

    addCurrency(userId, gold = 0, gems = 0) {
      const user = this.users[userId];
      if (!user) return false;
      user.gold = Math.max(0, (user.gold || 0) + gold);
      user.gems = Math.max(0, (user.gems || 0) + gems);
      this._saveUsers();
      return true;
    }

    deductCurrency(userId, gold = 0, gems = 0) {
      const user = this.users[userId];
      if (!user) return false;
      if ((user.gold || 0) < gold || (user.gems || 0) < gems) return false;
      user.gold -= gold;
      user.gems -= gems;
      this._saveUsers();
      return true;
    }

    recordRunResult(userId, { score, goldEarned, gemsEarned, stageCleared, stage, stars }) {
      const user = this.users[userId];
      if (!user) return null;
      user.totalRuns = (user.totalRuns || 0) + 1;
      if (score > (user.highScore || 0)) user.highScore = score;
      user.gold = (user.gold || 0) + goldEarned;
      user.gems = (user.gems || 0) + gemsEarned;
      if (stars > 0) {
        if (!user.stars) user.stars = {};
        user.stars[stage] = Math.max(user.stars[stage] || 0, stars);
      }
      if (stageCleared && (user.currentStage || 1) <= stageCleared) {
        user.currentStage = stageCleared + 1;
      }
      this._saveUsers();
      return user;
    }

    // 하루 한 번 선물 (기기 날짜 기준)
    static todayKey() {
      const d = new Date();
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    }

    canClaimGift(userId) {
      const user = this.users[userId];
      return !!user && user.lastGiftDate !== UserDatabase.todayKey();
    }

    claimGift(userId) {
      if (!this.canClaimGift(userId)) return null;
      const gift = { gold: 100, gems: 2 };
      this.users[userId].lastGiftDate = UserDatabase.todayKey();
      this.addCurrency(userId, gift.gold, gift.gems);
      return gift;
    }

    purchaseItem(userId, itemId) {
      const user = this.users[userId];
      if (!user) throw new Error('유저를 찾을 수 없습니다.');
      const item = getItemById(itemId);
      if (!item) throw new Error('존재하지 않는 아이템입니다.');
      if (user.inventory.includes(itemId)) throw new Error('이미 보유하고 있는 아이템입니다.');

      if (item.priceType === 'gold') {
        if (!this.deductCurrency(userId, item.price, 0)) throw new Error('골드가 부족해요.');
      } else if (item.priceType === 'gem') {
        if (!this.deductCurrency(userId, 0, item.price)) throw new Error('보석이 부족해요.');
      }

      user.inventory.push(itemId);
      this._saveUsers();
      return { success: true, item };
    }

    equipItem(userId, itemId) {
      const user = this.users[userId];
      if (!user) throw new Error('유저를 찾을 수 없습니다.');
      const item = getItemById(itemId);
      if (!item) throw new Error('존재하지 않는 아이템입니다.');
      if (!user.inventory.includes(itemId)) throw new Error('보유하지 않은 아이템은 장착할 수 없습니다.');
      if (!user.customization) user.customization = createDefaultCustomization();
      user.customization[item.category] = itemId;
      this._saveUsers();
      return { success: true, customization: user.customization };
    }
  }

  // ============================================================
  // 3. DifficultyManager (숫자 폭증 방지 & 뺄셈/나눗셈 적극 도입)
  // ============================================================
  // 색은 design/design.md에 정리되어 있다. 바꿀 때는 두 곳을 함께 고친다.
  // 7세 이하: 더하기·곱하기는 파랑, 빼기·나누기는 빨강
  const GATE_COLOR_PLUS = 0x4fc3f7;
  const GATE_COLOR_MINUS = 0xff7f98;
  // 무지개 7색. 문(8세 이상)은 진한 gate 색, 계단은 연한 stair 색을 쓴다.
  const RAINBOW = [
    { name: '빨강', gate: 0xff5c72, stair: 0xff8a9b },
    { name: '주황', gate: 0xff9640, stair: 0xffb27a },
    { name: '노랑', gate: 0xffd02e, stair: 0xffe07a },
    { name: '초록', gate: 0x45c97f, stair: 0x8fe3a5 },
    { name: '파랑', gate: 0x3fb4ff, stair: 0x86cfff },
    { name: '남색', gate: 0x4a62d8, stair: 0x93a5ff },
    { name: '보라', gate: 0xb072f2, stair: 0xc79bff }
  ];

  class DifficultyManager {
    static getAgeTier(age) {
      if (age <= 7) return 'toddler';
      if (age <= 10) return 'junior';
      if (age <= 13) return 'middle';
      return 'pro';
    }

    static getConfig(age, stage = 1) {
      const tier = this.getAgeTier(age);
      const stageBonusSpeed = Math.min((stage - 1) * 8, 40); // 7세 이하만 쓴다
      const ramp = this.getStageRamp(age, stage);

      switch (tier) {
        case 'toddler':
          return {
            tier: 'toddler',
            tierName: '새싹 키즈 (7세 이하)',
            forwardSpeed: 150 + stageBonusSpeed * 0.4,
            lateralSpeed: 420,
            allowedOperators: ['+', '-'], // 곱셈, 나눗셈 절대 금지
            stairCostPerStep: 3,          // 무지개 7계단 1칸당 3명 소모
            targetCrowdGoal: 22 + Math.min((stage - 1) * 4, 15),
            stairStepsCount: 7,           // 7색 무지개 계단
            obstacleSpawnRate: 0.45,
            gatePairsCount: 10,           // 긴 트랙에 맞춘 게이트 증설
            maxDisplayCrowd: 70,
            description: '곱셈/나눗셈 없이 직관적인 덧셈(+)과 뺄셈(-)으로 귀여운 티니핑과 안전하게 달려요!'
          };

        case 'junior':
          return {
            tier: 'junior',
            tierName: '주니어 러너 (8~10세)',
            forwardSpeed: 185 * ramp.speed,
            lateralSpeed: 440,
            allowedOperators: ['+', '-', '*'],
            maxMultiplier: 2,
            stairCostPerStep: 5,          // 7계단 1칸당 5명 소모
            targetCrowdGoal: 36 + Math.min((stage - 1) * 5, 20),
            stairStepsCount: 7,           // 7색 무지개 계단
            obstacleSpawnRate: 0.55,
            gatePairsCount: 12 + ramp.extraGates,
            maxDisplayCrowd: 85,
            description: '더하기, 빼기와 전략적인 2배(×2) 게이트를 조율하여 7 무지개 계단을 정복하세요!'
          };

        case 'middle':
          return {
            tier: 'middle',
            tierName: '어드밴스드 (11~13세)',
            forwardSpeed: 215 * ramp.speed,
            lateralSpeed: 460,
            allowedOperators: ['+', '-', '*', '/'],
            maxMultiplier: 2,
            maxDivisor: 2,
            stairCostPerStep: 7,          // 7계단 1칸당 7명 소모
            targetCrowdGoal: 50 + Math.min((stage - 1) * 6, 25),
            stairStepsCount: 7,           // 7색 무지개 계단
            obstacleSpawnRate: 0.68,
            gatePairsCount: 14 + ramp.extraGates,
            maxDisplayCrowd: 100,
            description: '적극적인 뺄셈/나눗셈 게이트 속에서 최적의 경로를 찾아 7 무지개 계단 끝까지 돌파하세요!'
          };

        case 'pro':
        default:
          return {
            tier: 'pro',
            tierName: '마스터 러너 (14세 이상)',
            forwardSpeed: 245 * ramp.speed,
            lateralSpeed: 480,
            allowedOperators: ['+', '-', '*', '/'],
            maxMultiplier: 3,
            maxDivisor: 3,
            stairCostPerStep: 9,          // 7계단 1칸당 9명 소모
            targetCrowdGoal: 65 + Math.min((stage - 1) * 8, 35),
            stairStepsCount: 7,           // 7색 무지개 계단
            obstacleSpawnRate: 0.78,
            gatePairsCount: 16 + ramp.extraGates,
            maxDisplayCrowd: 120,
            description: '함정 나눗셈과 감점 게이트를 뚫고 7 무지개 계단 정상의 황금 보물상자를 획득하세요!'
          };
      }
    }

    /**
     * 8세 이상의 스테이지별 난이도. 짝수 스테이지에서 빨라지고, 홀수 스테이지에서 문이 1쌍 늘어 간격이 줄어든다.
     * 9스테이지에서 멈춘다. (그 뒤로는 문을 보고 움직일 시간이 모자란다)
     */
    static getStageRamp(age, stage = 1) {
      const step = { junior: 0.08, middle: 0.06, pro: 0.03 }[this.getAgeTier(age)] || 0;
      const ups = step ? Math.min(Math.max(0, stage - 1), 8) : 0;
      return {
        speed: 1 + Math.ceil(ups / 2) * step,
        extraGates: Math.floor(ups / 2), // 트랙 길이는 그대로라 문이 늘면 간격이 줄어든다
        change: !step || stage < 2 || stage > 9 ? null : (stage % 2 === 0 ? 'speed' : 'gap')
      };
    }

    static pickGateStyle(age, pair) {
      if (this.getAgeTier(age) !== 'toddler') {
        const a = Math.floor(Math.random() * RAINBOW.length);
        const b = (a + 1 + Math.floor(Math.random() * (RAINBOW.length - 1))) % RAINBOW.length;
        // 하트 장식도 정답 단서가 되므로 양쪽에 똑같이 단다.
        return { mixed: true, left: { color: RAINBOW[a].gate, heart: true }, right: { color: RAINBOW[b].gate, heart: true } };
      }
      const plain = (side) => {
        const isPos = side.op === '+' || side.op === '*';
        return { color: isPos ? GATE_COLOR_PLUS : GATE_COLOR_MINUS, heart: isPos };
      };
      return { mixed: false, left: plain(pair.left), right: plain(pair.right) };
    }

    static generateGatePair(age, stage = 1, gateIndex = 0) {
      const config = this.getConfig(age, stage);
      const { allowedOperators, tier } = config;

      // 28% 확률로 둘 다 마이너스인 게이트 (피해 최소화 선택)
      const isDoubleNegativeGate = gateIndex > 1 && Math.random() < 0.28;

      let left, right;

      if (isDoubleNegativeGate) {
        if (tier === 'toddler') {
          left = { op: '-', val: 2 + Math.floor(Math.random() * 2) };
          right = { op: '-', val: 4 + Math.floor(Math.random() * 3) };
        } else {
          if (allowedOperators.includes('/') && Math.random() < 0.5) {
            left = { op: '/', val: 2 };
            right = { op: '-', val: 6 + Math.floor(Math.random() * 8) };
          } else {
            left = { op: '-', val: 4 + Math.floor(Math.random() * 6) };
            right = { op: '-', val: 10 + Math.floor(Math.random() * 10) };
          }
        }
      } else {
        const pickPositive = () => {
          if (allowedOperators.includes('*') && Math.random() < 0.18) {
            return { op: '*', val: 2 };
          }
          let addVal = 3 + Math.floor(Math.random() * 5);
          if (tier === 'middle' || tier === 'pro') addVal = 5 + Math.floor(Math.random() * 8);
          return { op: '+', val: addVal };
        };

        const pickNegative = () => {
          if (tier === 'toddler') {
            return { op: '-', val: 2 + Math.floor(Math.random() * 4) };
          }
          if (allowedOperators.includes('/') && Math.random() < 0.45) {
            return { op: '/', val: 2 };
          }
          return { op: '-', val: 4 + Math.floor(Math.random() * 10) };
        };

        left = pickPositive();
        right = pickNegative();
      }

      if (Math.random() < 0.5) {
        const temp = left;
        left = right;
        right = temp;
      }

      return {
        left: { op: left.op, val: left.val, text: formatOpText(left.op, left.val) },
        right: { op: right.op, val: right.val, text: formatOpText(right.op, right.val) }
      };
    }

    /**
     * [요구사항 2 해결] 각 라운드마다 계단 끝을 올라갈 수 있는 승리 경로(Winning Path) 100% 보장 생성기
     */
    static generateValidatedTrackGates(age, stage = 1) {
      const config = this.getConfig(age, stage);
      const { gatePairsCount, stairCostPerStep, stairStepsCount, tier } = config;

      const requiredToReachTop = stairCostPerStep * stairStepsCount + 1;
      const targetOptimal = requiredToReachTop + 10;

      const gates = [];
      for (let i = 1; i <= gatePairsCount; i++) {
        gates.push(this.generateGatePair(age, stage, i));
      }

      const plus = (val) => ({ op: '+', val, text: formatOpText('+', val) });
      const apply = (count, side) => this.evaluateGate(count, side.op, side.val);
      const best = (count, pair) => Math.max(apply(count, pair.left), apply(count, pair.right));
      const worseSide = (count, pair) => (apply(count, pair.left) <= apply(count, pair.right) ? 'left' : 'right');

      // 첫 문은 친구가 1명뿐이라 빼기를 고르면 바로 끝난다. 둘 다 더하기로 둔다.
      const small = 2 + Math.floor(Math.random() * 2);
      const big = small + 2 + Math.floor(Math.random() * 3);
      gates[0] = Math.random() < 0.5 ? { left: plus(small), right: plus(big) } : { left: plus(big), right: plus(small) };

      // 최선으로 골라도 중간에 친구가 거의 사라지는 문은 한쪽을 더하기로 바꾼다.
      let count = 1;
      for (const pair of gates) {
        if (best(count, pair) < 3) pair[worseSide(count, pair)] = plus(4 + Math.floor(Math.random() * 4));
        count = best(count, pair);
      }

      // 정상에 필요한 인원이 될 때까지 '덜 좋은 쪽'만 더하기로 올린다. (최선 경로가 나빠지지 않는다)
      const simulate = () => gates.reduce((c, pair) => best(c, pair), 1);
      for (let iter = 0; iter < 15 && simulate() < targetOptimal; iter++) {
        const targetIdx = 1 + Math.floor(Math.random() * (gates.length - 1));
        const before = gates.slice(0, targetIdx).reduce((c, pair) => best(c, pair), 1);
        const val = tier === 'toddler' ? 5 + Math.floor(Math.random() * 4) : 8 + Math.floor(Math.random() * 8);
        gates[targetIdx][worseSide(before, gates[targetIdx])] = plus(val);
      }

      if (simulate() < targetOptimal) {
        const last = gates[gates.length - 1];
        const before = gates.slice(0, -1).reduce((c, pair) => best(c, pair), 1);
        last[worseSide(before, last)] = plus(targetOptimal - before);
      }

      return gates;
    }

    static evaluateGate(currentCount, op, val) {
      let result = currentCount;
      switch (op) {
        case '+': result = currentCount + val; break;
        case '-': result = currentCount - val; break;
        case '*': result = currentCount * val; break;
        case '/': result = val > 0 ? Math.floor(currentCount / val) : currentCount; break;
      }
      return Math.max(0, Math.floor(result));
    }
  }

  function formatOpText(op, val) {
    if (op === '*') return `×${val}`;
    if (op === '/') return `÷${val}`;
    if (op === '+') return `+${val}`;
    if (op === '-') return `-${val}`;
    return `${op}${val}`;
  }

  // ============================================================
  // 4. SoundFx
  // ============================================================
  class SoundFx {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      try { this.enabled = localStorage.getItem('hyper_run_sound_v1') !== 'off'; } catch (e) { }
      this.bgmPlaying = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
    }

    _init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playGatePositive() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.04);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.04 + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.04);
        osc.stop(this.ctx.currentTime + i * 0.04 + 0.1);
      });
    }

    playGateNegative() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    }

    playObstacleHit() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    }

    playStairStep(pitch = 1.0) {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const baseFreq = 400 * pitch;
      osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, this.ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.09);
    }

    playVictoryFanfare() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const melody = [
        { f: 392.00, d: 0.12 },
        { f: 523.25, d: 0.12 },
        { f: 659.25, d: 0.12 },
        { f: 783.99, d: 0.35 }
      ];
      let t = this.ctx.currentTime;
      melody.forEach(n => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + n.d);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + n.d);
        t += n.d * 1.05;
      });
    }

    playCrownSparkle() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const bells = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
      bells.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const startT = this.ctx.currentTime + i * 0.08;
        osc.frequency.setValueAtTime(freq, startT);
        gain.gain.setValueAtTime(0.14, startT);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startT);
        osc.stop(startT + 0.35);
      });
    }

    _tone(freq, start, dur, type = 'sine', vol = 0.08) {
      const t = this.ctx.currentTime + start;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    }

    playCandy(step = 0) {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const scale = [783.99, 880, 987.77, 1174.66, 1318.51];
      this._tone(scale[step % scale.length], 0, 0.12, 'sine', 0.07);
    }

    playPowerUp() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      [659.25, 880, 1108.73, 1318.51].forEach((f, i) => this._tone(f, i * 0.06, 0.18, 'triangle', 0.1));
    }

    playClick() {
      if (!this.enabled) return;
      this._init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    }

    startBgm() {
      if (!this.enabled || this.bgmPlaying) return;
      this._init();
      if (!this.ctx) return;

      this.bgmPlaying = true;
      this.bgmStep = 0;

      const melodyNotes = [
        523.25, 659.25, 783.99, 880.00,
        783.99, 659.25, 523.25, 587.33,
        659.25, 783.99, 698.46, 587.33,
        523.25, 659.25, 587.33, 523.25
      ];

      const bassNotes = [
        130.81, 130.81, 130.81, 130.81,
        110.00, 110.00, 110.00, 110.00,
        87.31,  87.31,  87.31,  87.31,
        98.00,  98.00,  98.00,  98.00
      ];

      const stepDuration = 0.175;

      const playNextStep = () => {
        if (!this.bgmPlaying || !this.enabled || !this.ctx) return;

        const now = this.ctx.currentTime;
        const freq = melodyNotes[this.bgmStep % melodyNotes.length];
        const bassFreq = bassNotes[this.bgmStep % bassNotes.length];

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);

        if (this.bgmStep % 2 === 0) {
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();
          bassOsc.type = 'sine';
          bassOsc.frequency.setValueAtTime(bassFreq, now);

          bassGain.gain.setValueAtTime(0.045, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

          bassOsc.connect(bassGain);
          bassGain.connect(this.ctx.destination);
          bassOsc.start(now);
          bassOsc.stop(now + 0.33);
        }

        this.bgmStep = (this.bgmStep + 1) % melodyNotes.length;
        this.bgmTimer = setTimeout(playNextStep, stepDuration * 1000);
      };

      playNextStep();
    }

    stopBgm() {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    }

    toggleSound() {
      this.enabled = !this.enabled;
      try { localStorage.setItem('hyper_run_sound_v1', this.enabled ? 'on' : 'off'); } catch (e) { }
      if (!this.enabled) this.stopBgm();
      return this.enabled;
    }
  }

  const sound = new SoundFx();

  // ============================================================
  // 5. ParticleSystem (2D 오버레이)
  // ============================================================
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.floatingTexts = [];
    }

    reset() {
      this.particles = [];
      this.floatingTexts = [];
    }

    /**
     * 피격 또는 게이트 통과 시 부유 텍스트 생성 (-N, +N)
     */
    spawnFloatingText(x, y, text, color = '#ffffff') {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        alpha: 1.0,
        scale: 1.4,
        vy: -48,
        life: 1.1
      });
    }

    // 하트·별·번개 모양 가루 (꾸미기 오라, 피버)
    spawnShapes(x, y, count, shape, colors) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 46,
          y: y + (Math.random() - 0.5) * 22,
          vx: (Math.random() - 0.5) * 40,
          vy: -25 - Math.random() * 35,
          size: 9 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1.0,
          gravity: -5,
          shape,
          life: 0.6 + Math.random() * 0.4,
          maxLife: 1.0
        });
      }
    }

    spawnBurst(x, y, count = 20, colors = ['#00d2ff', '#ffffff', '#ffe600']) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 120;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          size: 3 + Math.random() * 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1.0,
          gravity: 140,
          life: 0.6 + Math.random() * 0.4,
          maxLife: 1.0
        });
      }
    }

    spawnConfetti(x, y, count = 60) {
      const rainbow = ['#ff4b8b', '#00d2ff', '#ffe600', '#55ff77', '#ff9900', '#9d4edd'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const speed = 140 + Math.random() * 260;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          color: rainbow[Math.floor(Math.random() * rainbow.length)],
          alpha: 1.0,
          gravity: 220,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 10,
          life: 1.5 + Math.random() * 0.8,
          maxLife: 2.2
        });
      }
    }

    spawnFireworks(x, y, count = 70) {
      const fireColors = ['#ff0055', '#ffe600', '#00d2ff', '#00ff88', '#ff33bb', '#ffffff', '#ff9900'];
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const speed = 90 + Math.random() * 240;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3.5 + Math.random() * 4,
          color: fireColors[Math.floor(Math.random() * fireColors.length)],
          alpha: 1.0,
          gravity: 90,
          life: 1.2 + Math.random() * 0.8,
          maxLife: 2.0
        });
      }
    }

    spawnFairyDust(x, y, count = 2) {
      const fairyColors = ['#ff9ebb', '#ffd166', '#a0e7e5', '#ffffff', '#ff70a6'];
      for (let i = 0; i < count; i++) {
        const offsetX = (Math.random() - 0.5) * 28;
        const offsetY = (Math.random() - 0.5) * 16;
        this.particles.push({
          x: x + offsetX,
          y: y + offsetY,
          vx: (Math.random() - 0.5) * 20,
          vy: -15 - Math.random() * 25,
          size: 2.2 + Math.random() * 2.5,
          color: fairyColors[Math.floor(Math.random() * fairyColors.length)],
          alpha: 0.9,
          gravity: -5,
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.8
        });
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.gravity) p.vy += p.gravity * dt;
        if (p.rotation !== undefined) p.rotation += p.rotSpeed * dt;
        p.life -= dt;
        p.alpha = Math.max(0, p.life / (p.maxLife || 1.0));
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      // 부유 텍스트 업데이트
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.life -= dt;
        ft.scale = Math.max(1.0, ft.scale - dt * 0.45);
        ft.alpha = Math.max(0, ft.life);
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    render(ctx) {
      ctx.save();
      for (const p of this.particles) {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.shape) {
          ctx.font = `${p.size * 1.6}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.shape, 0, 0);
        } else if (p.rotation !== undefined) {
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 부유 텍스트 렌더링 (-N, +N)
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = ft.alpha;
        ctx.save();
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale, ft.scale);
        ctx.font = '900 28px "Noto Sans KR", -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.lineWidth = 6;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#7a2150';
        ctx.strokeText(ft.text, 0, 0);

        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  // ============================================================
  // 6. Stickman3D & CrowdManager3D
  // ============================================================
  // 하트·별 모양 (장식, 아이템 공용)
  function heartShape(r) {
    const h = new THREE.Shape();
    h.moveTo(0, -0.9 * r);
    h.bezierCurveTo(-0.5 * r, -0.45 * r, -r, -0.1 * r, -r, 0.35 * r);
    h.bezierCurveTo(-r, 0.75 * r, -0.7 * r, 0.95 * r, -0.45 * r, 0.95 * r);
    h.bezierCurveTo(-0.2 * r, 0.95 * r, 0, 0.75 * r, 0, 0.55 * r);
    h.bezierCurveTo(0, 0.75 * r, 0.2 * r, 0.95 * r, 0.45 * r, 0.95 * r);
    h.bezierCurveTo(0.7 * r, 0.95 * r, r, 0.75 * r, r, 0.35 * r);
    h.bezierCurveTo(r, -0.1 * r, 0.5 * r, -0.45 * r, 0, -0.9 * r);
    return h;
  }

  function starShape(r) {
    const st = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.52;
      if (i === 0) st.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else st.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    st.closePath();
    return st;
  }

  function extrude(shape, depth, bevel = 0.05) {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8
    });
    g.center();
    return g;
  }

  function disposeTree(root) {
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
      for (const m of mats) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    });
  }

  // 유저의 꾸미기 상태 → 3D 모습
  function lookFromUser(user) {
    const c = { ...createDefaultCustomization(), ...((user && user.customization) || {}) };
    const skin = getItemById(c.skinTone);
    return {
      color: (skin && skin.color) || '#ff9ebb',
      hair: c.hairStyle, outfit: c.outfit, accessory: c.accessory, body: c.gender, aura: c.aura
    };
  }

  const AURA_SHAPES = {
    aura_spark: { shape: '⚡', colors: ['#ffb300'] },
    aura_hearts: { shape: '♥', colors: ['#ff4b8b', '#ff8fb8'] },
    aura_starlight: { shape: '★', colors: ['#a879ff', '#ffc93c', '#6fc8ff'] }
  };

  class Stickman3D {
    static _faceTexture = null;

    static getFaceTexture() {
      if (this._faceTexture) return this._faceTexture;
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);

      const drawEye = (cx, cy) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#240046';
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 46, 0, 0, Math.PI * 2);
        ctx.fill();

        const grad = ctx.createLinearGradient(0, -42, 0, 42);
        grad.addColorStop(0, '#5a189a');
        grad.addColorStop(0.5, '#c77dff');
        grad.addColorStop(1, '#ff70a6');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 4, 28, 40, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#10002b';
        ctx.beginPath();
        ctx.ellipse(0, -2, 14, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-7, -14, 9, 13, -0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(8, 12, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#240046';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, -40, 32, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.restore();
      };

      drawEye(78, 116);
      drawEye(178, 116);

      const drawBlush = (bx, by) => {
        const bGrad = ctx.createRadialGradient(bx, by, 0, bx, by, 22);
        bGrad.addColorStop(0, 'rgba(255, 75, 139, 0.75)');
        bGrad.addColorStop(1, 'rgba(255, 75, 139, 0)');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(bx, by, 22, 0, Math.PI * 2);
        ctx.fill();
      };

      drawBlush(50, 156);
      drawBlush(206, 156);

      ctx.strokeStyle = '#4a0e4e';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(120, 162, 7.5, 0, Math.PI * 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(136, 162, 7.5, 0.05, Math.PI);
      ctx.stroke();

      const texture = new THREE.CanvasTexture(canvas);
      this._faceTexture = texture;
      return texture;
    }

    static createRoyalCrown(T) {
      const crownGroup = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.15,
        roughness: 0.3,
        emissive: 0xffaa00,
        emissiveIntensity: 0.3
      });

      const bandGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.08, 18);
      const band = new THREE.Mesh(bandGeo, goldMat);
      crownGroup.add(band);

      const peakGeo = new THREE.ConeGeometry(0.065, 0.22, 6);
      const jewelColors = [0xff0055, 0x00d2ff, 0x00ff88, 0x9b51e0, 0xff7700];

      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const x = Math.cos(angle) * 0.24;
        const z = Math.sin(angle) * 0.24;

        const peak = new THREE.Mesh(peakGeo, goldMat);
        peak.position.set(x, 0.12, z);
        peak.rotation.y = -angle;
        crownGroup.add(peak);

        const jewelGeo = new THREE.SphereGeometry(0.035, 8, 8);
        const jewelMat = new THREE.MeshStandardMaterial({
          color: jewelColors[i],
          emissive: jewelColors[i],
          emissiveIntensity: 0.7,
          roughness: 0.1
        });
        const jewel = new THREE.Mesh(jewelGeo, jewelMat);
        jewel.position.set(x, 0.24, z);
        crownGroup.add(jewel);
      }

      const centerJewelGeo = new THREE.OctahedronGeometry(0.07);
      const centerJewelMat = new THREE.MeshStandardMaterial({
        color: 0xff007f,
        emissive: 0xff007f,
        emissiveIntensity: 0.85,
        roughness: 0.1
      });
      const centerJewel = new THREE.Mesh(centerJewelGeo, centerJewelMat);
      centerJewel.position.set(0, 0.15, 0.26);
      crownGroup.add(centerJewel);

      return crownGroup;
    }

    /**
     * 같은 모습의 캐릭터가 함께 쓰는 도형·재질 묶음. 군단 전체가 하나를 공유한다.
     */
    static createKit(look) {
      const std = (color, emissive = 0.16, extra = {}) => {
        const c = new THREE.Color(color);
        return new THREE.MeshStandardMaterial({
          color: c, roughness: 0.55, metalness: 0, emissive: c.clone().multiplyScalar(emissive), ...extra
        });
      };
      const outfitColors = { outfit_hoodie: '#7fe0c3', outfit_cape: '#8ec5ff', outfit_royal: '#fff6dc' };
      const dress = outfitColors[look.outfit] || new THREE.Color(look.color).offsetHSL(0, 0.1, 0.07);

      const arm = new THREE.CylinderGeometry(0.045, 0.05, 0.26, 8);
      arm.translate(0, -0.13, 0);
      const leg = new THREE.CylinderGeometry(0.05, 0.055, 0.26, 8);
      leg.translate(0, -0.13, 0);
      const ear = new THREE.SphereGeometry(0.13, 12, 10);
      ear.scale(1.0, 1.4, 0.7);

      const wing = new THREE.Shape();
      wing.moveTo(0, 0);
      wing.quadraticCurveTo(0.2, 0.25, 0.32, 0.28);
      wing.quadraticCurveTo(0.38, 0.15, 0.25, 0.0);
      wing.quadraticCurveTo(0.15, -0.15, 0, 0);

      const bodyGeo = look.body === 'gender_boy'
        ? new THREE.CylinderGeometry(0.15, 0.2, 0.4, 16)
        : new THREE.CylinderGeometry(0.12, look.body === 'gender_girl' ? 0.37 : 0.28, 0.42, 16);

      return {
        look,
        geo: {
          head: new THREE.SphereGeometry(0.38, 20, 16),
          face: new THREE.PlaneGeometry(0.66, 0.66),
          gem: extrude(heartShape(0.09), 0.03, 0.012),
          ear, arm, leg, body: bodyGeo,
          bow: extrude(heartShape(0.08), 0.03, 0.01),
          wing: new THREE.ShapeGeometry(wing),
          shadow: new THREE.CircleGeometry(0.32, 12)
        },
        mat: {
          skin: std(look.color),
          dress: std(dress),
          white: std('#ffffff', 0.1),
          gem: std('#ff3f8e', 0.5),
          accent: std('#ff5f9e', 0.25),
          gold: std('#ffd24d', 0.3),
          hair: std('#c98a5e', 0.12),
          dark: std('#6b4a7d', 0.1),
          face: new THREE.MeshBasicMaterial({ map: this.getFaceTexture(), transparent: true, depthWrite: false }),
          wing: std('#ffffff', 0.4, { transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
          shadow: new THREE.MeshBasicMaterial({ color: 0xb0688f, transparent: true, opacity: 0.28, depthWrite: false })
        }
      };
    }

    static _addMesh(parent, geo, mat, x, y, z) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }

    // 상점에서 장착한 머리·의상·소품을 붙인다.
    static _addCostume(kit, group, headPivot) {
      const { look, mat, geo } = kit;
      const g = (name, make) => geo[name] || (geo[name] = make());
      const add = this._addMesh;

      if (look.hair === 'hair_spiky') {
        const cone = g('spike', () => new THREE.ConeGeometry(0.1, 0.3, 8));
        for (let i = 0; i < 5; i++) {
          const a = (i - 2) * 0.42;
          const m = add(headPivot, cone, mat.hair, Math.sin(a) * 0.4, Math.cos(a) * 0.4, -0.08);
          m.rotation.z = -a;
        }
        add(headPivot, g('hairBack', () => new THREE.SphereGeometry(0.39, 16, 12)), mat.hair, 0, 0.04, -0.05);
      } else if (look.hair === 'hair_ponytail') {
        add(headPivot, g('hairBack', () => new THREE.SphereGeometry(0.39, 16, 12)), mat.hair, 0, 0.04, -0.05);
        add(headPivot, g('tie', () => new THREE.SphereGeometry(0.09, 10, 8)), mat.accent, 0, 0.3, -0.34);
        const tail = add(headPivot, g('tail', () => {
          const t = new THREE.SphereGeometry(0.14, 12, 10);
          t.scale(0.9, 2.1, 0.9);
          return t;
        }), mat.hair, 0, 0.06, -0.5);
        tail.rotation.x = 0.35;
      } else if (look.hair === 'hair_cap') {
        add(headPivot, g('cap', () => new THREE.SphereGeometry(0.41, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42)), mat.accent, 0, 0.03, 0);
        const brim = add(headPivot, g('brim', () => {
          const b = new THREE.CylinderGeometry(0.27, 0.27, 0.035, 18);
          b.scale(1, 1, 0.9);
          return b;
        }), mat.accent, 0, 0.17, 0.33);
        brim.rotation.x = 0.12;
      }

      if (look.body === 'gender_girl') {
        const bowL = add(headPivot, geo.gem, mat.accent, -0.3, 0.36, 0.02);
        bowL.scale.set(1.7, 1.7, 1.7);
        bowL.rotation.z = 0.6;
      }

      if (look.outfit === 'outfit_hoodie') {
        const hood = add(group, g('hood', () => new THREE.TorusGeometry(0.17, 0.075, 8, 16)), mat.dress, 0, 0.62, -0.08);
        hood.rotation.x = Math.PI / 2.4;
      } else if (look.outfit === 'outfit_cape') {
        const cape = add(group, g('cape', () => new THREE.CylinderGeometry(0.16, 0.4, 0.52, 14, 1, true, Math.PI * 0.6, Math.PI * 0.8)), mat.cape || (mat.cape = new THREE.MeshStandardMaterial({
          color: 0xff5f7e, emissive: 0x4d1c26, roughness: 0.6, side: THREE.DoubleSide
        })), 0, 0.42, -0.05);
        cape.rotation.x = 0.12;
      } else if (look.outfit === 'outfit_royal') {
        const hem = add(group, g('hem', () => new THREE.TorusGeometry(look.body === 'gender_girl' ? 0.35 : (look.body === 'gender_boy' ? 0.2 : 0.27), 0.035, 8, 20)), mat.gold, 0, 0.28, 0);
        hem.rotation.x = Math.PI / 2;
        const collar = add(group, g('collar', () => new THREE.TorusGeometry(0.14, 0.035, 8, 16)), mat.gold, 0, 0.62, 0);
        collar.rotation.x = Math.PI / 2;
      }

      if (look.accessory === 'acc_glasses') {
        const lens = g('lens', () => {
          const l = new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18);
          l.rotateX(Math.PI / 2);
          return l;
        });
        add(headPivot, lens, mat.dark, -0.13, 0.05, 0.4);
        add(headPivot, lens, mat.dark, 0.13, 0.05, 0.4);
        add(headPivot, g('bridge', () => new THREE.BoxGeometry(0.7, 0.03, 0.03)), mat.accent, 0, 0.07, 0.39);
      } else if (look.accessory === 'acc_headphone') {
        add(headPivot, g('band', () => new THREE.TorusGeometry(0.42, 0.035, 8, 20, Math.PI)), mat.white, 0, 0.04, 0);
        const cup = g('cup', () => {
          const c = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16);
          c.rotateZ(Math.PI / 2);
          return c;
        });
        add(headPivot, cup, mat.accent, -0.42, 0.0, 0.04);
        add(headPivot, cup, mat.accent, 0.42, 0.0, 0.04);
      } else if (look.accessory === 'acc_crown') {
        // 보석 없는 작은 왕관 (피날레 왕관과 구분)
        const band = add(headPivot, g('miniBand', () => new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16)), mat.gold, 0, 0.38, 0);
        const peak = g('miniPeak', () => new THREE.ConeGeometry(0.055, 0.16, 6));
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          add(band, peak, mat.gold, Math.cos(a) * 0.17, 0.1, Math.sin(a) * 0.17);
        }
      }
    }

    // 주위를 도는 오라 (맨 앞 캐릭터와 미리보기에만 붙인다)
    static createAura(auraId) {
      const info = AURA_SHAPES[auraId];
      if (!info) return null;
      const aura = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.font = '48px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = info.colors[i % info.colors.length];
        ctx.fillText(info.shape, 32, 34);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }));
        const a = (i / 5) * Math.PI * 2;
        sp.position.set(Math.cos(a) * 0.72, 0.35 + (i % 3) * 0.32, Math.sin(a) * 0.72);
        sp.scale.set(0.26, 0.26, 1);
        aura.add(sp);
      }
      return aura;
    }

    static createStickmanMesh(kit) {
      const { geo, mat } = kit;
      const add = this._addMesh;
      const group = new THREE.Group();

      const headPivot = new THREE.Group();
      headPivot.position.y = 0.92;
      group.add(headPivot);
      add(headPivot, geo.head, mat.skin, 0, 0, 0);
      add(headPivot, geo.face, mat.face, 0, 0.02, 0.385);
      const gem = add(headPivot, geo.gem, mat.gem, 0, 0.33, 0.24);
      gem.rotation.x = -0.6;
      const earLeft = add(headPivot, geo.ear, mat.skin, -0.36, 0.12, -0.05);
      earLeft.rotation.z = 0.35;
      const earRight = add(headPivot, geo.ear, mat.skin, 0.36, 0.12, -0.05);
      earRight.rotation.z = -0.35;

      add(group, geo.body, mat.dress, 0, 0.46, 0);
      add(group, geo.bow, mat.white, 0, 0.6, 0.17);
      this._addCostume(kit, group, headPivot);

      const pivot = (x, y, z, g, m, sx = 1) => {
        const p = new THREE.Group();
        p.position.set(x, y, z);
        const mesh = new THREE.Mesh(g, m);
        mesh.scale.x = sx;
        p.add(mesh);
        group.add(p);
        return p;
      };
      const leftWingPivot = pivot(-0.08, 0.52, -0.17, geo.wing, mat.wing, -1);
      const rightWingPivot = pivot(0.08, 0.52, -0.17, geo.wing, mat.wing, 1);
      const leftArmPivot = pivot(-0.18, 0.60, 0, geo.arm, mat.skin);
      const rightArmPivot = pivot(0.18, 0.60, 0, geo.arm, mat.skin);
      const leftLegPivot = pivot(-0.11, 0.26, 0, geo.leg, mat.skin);
      const rightLegPivot = pivot(0.11, 0.26, 0, geo.leg, mat.skin);

      const shadow = add(group, geo.shadow, mat.shadow, 0, 0.03, 0);
      shadow.rotation.x = -Math.PI / 2;

      group.userData = {
        headPivot, crownMesh: null,
        leftWingPivot, rightWingPivot, leftArmPivot, rightArmPivot,
        leftLegPivot, rightLegPivot, runPhase: Math.random() * Math.PI * 2
      };
      return group;
    }

    static updateStickmanAnimation(meshGroup, runTimer, state = 'running') {
      const d = meshGroup.userData;
      if (!d || !d.leftLegPivot) return;

      if (state === 'fallen') {
        meshGroup.rotation.x = Math.PI / 2;
        meshGroup.position.y = 0.15;
        return;
      }

      if (state === 'cheering') {
        const jump = Math.abs(Math.sin(runTimer * 8)) * 0.48;
        meshGroup.rotation.x = 0;
        meshGroup.position.y = jump;

        d.leftArmPivot.rotation.z = Math.PI * 0.75;
        d.rightArmPivot.rotation.z = -Math.PI * 0.75;
        d.leftArmPivot.rotation.x = 0;
        d.rightArmPivot.rotation.x = 0;

        const wingFlutter = Math.sin(runTimer * 28) * 0.65;
        d.leftWingPivot.rotation.y = wingFlutter;
        d.rightWingPivot.rotation.y = -wingFlutter;

        if (d.headPivot) d.headPivot.rotation.z = Math.sin(runTimer * 6) * 0.12;

        d.leftLegPivot.rotation.x = 0;
        d.rightLegPivot.rotation.x = 0;
        return;
      }

      const cycle = runTimer * 14 + d.runPhase;
      const legAngle = Math.sin(cycle) * 0.75;
      const armAngle = Math.cos(cycle) * 0.65;
      const bobbing = Math.abs(Math.sin(cycle * 2)) * 0.08;

      meshGroup.position.y = bobbing;
      meshGroup.rotation.x = 0.08;

      d.leftLegPivot.rotation.x = legAngle;
      d.rightLegPivot.rotation.x = -legAngle;

      d.leftArmPivot.rotation.x = -armAngle;
      d.rightArmPivot.rotation.x = armAngle;
      d.leftArmPivot.rotation.z = 0.18;
      d.rightArmPivot.rotation.z = -0.18;

      const wingFlap = Math.sin(runTimer * 20 + d.runPhase) * 0.42;
      d.leftWingPivot.rotation.y = wingFlap;
      d.rightWingPivot.rotation.y = -wingFlap;

      if (d.headPivot) d.headPivot.rotation.z = Math.sin(cycle) * 0.06;
    }
  }

  class CrowdManager3D {
    constructor(scene) {
      this.scene = scene;
      this.crowdGroup = new THREE.Group();
      this.scene.add(this.crowdGroup);

      this.pool = [];
      this.displayMax = 60;
      this.kit = null;
      this.aura = null;
      this.lookKey = '';
    }

    // 꾸미기가 바뀌었을 때만 군단을 새로 만든다.
    setLook(look) {
      const key = JSON.stringify(look);
      if (key === this.lookKey) return;
      this.lookKey = key;
      for (const s of this.pool) this.crowdGroup.remove(s);
      this.pool = [];
      if (this.kit) {
        Object.values(this.kit.geo).forEach(g => g.dispose());
        Object.values(this.kit.mat).forEach(m => m.dispose());
      }
      if (this.aura) {
        this.crowdGroup.remove(this.aura);
        disposeTree(this.aura);
      }
      this.kit = Stickman3D.createKit(look);
      this.aura = Stickman3D.createAura(look.aura);
      if (this.aura) this.crowdGroup.add(this.aura);
    }

    setLeadCrown(visible) {
      const lead = this.pool[0];
      if (!lead) return;
      if (!lead.userData.crownMesh) {
        if (!visible) return;
        const crown = Stickman3D.createRoyalCrown();
        crown.position.y = 0.4;
        crown.scale.set(1.15, 1.15, 1.15);
        lead.userData.headPivot.add(crown);
        lead.userData.crownMesh = crown;
      }
      lead.userData.crownMesh.visible = visible;
    }

    updateCrowd(targetCount, centerX, centerZ, runTimer, state = 'running', baseY = 0) {
      this.crowdGroup.position.set(centerX, baseY, centerZ);
      const visualCount = Math.max(1, Math.min(targetCount, this.displayMax));

      while (this.pool.length < visualCount) {
        const s = Stickman3D.createStickmanMesh(this.kit);
        this.pool.push(s);
        this.crowdGroup.add(s);
      }

      const goldenAngle = 2.39996;
      const spacing = Math.min(0.52, 2.9 / Math.sqrt(visualCount));
      const edge = 3.6; // 길 밖으로 나가지 않게

      for (let i = 0; i < this.pool.length; i++) {
        const s = this.pool[i];
        s.visible = i < visualCount;
        if (!s.visible) continue;
        const r = Math.sqrt(i) * spacing;
        const theta = i * goldenAngle;
        const x = Math.max(-edge, Math.min(edge, Math.cos(theta) * r + centerX)) - centerX;
        s.position.set(x, 0, Math.sin(theta) * (r * 0.85));
        Stickman3D.updateStickmanAnimation(s, runTimer, state);
      }
      if (this.aura) this.aura.rotation.y = runTimer * 2;
    }

    // 장애물 판정용 반지름. 인원이 많아도 피할 수 있게 1.0을 넘지 않는다.
    getCrowdRadius(count) {
      const visualCount = Math.min(count, this.displayMax);
      if (visualCount <= 1) return 0.45;
      return Math.min(1.0, Math.sqrt(visualCount) * 0.44);
    }
  }

  /**
   * 로비·상점의 3D 캐릭터 미리보기
   */
  class CharacterPreview {
    constructor(canvas) {
      this.canvas = canvas;
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.scene = new THREE.Scene();
      this.scene.add(new THREE.HemisphereLight(0xffffff, 0xffd9e8, 0.85));
      const light = new THREE.DirectionalLight(0xffffff, 0.35);
      light.position.set(2, 4, 5);
      this.scene.add(light);
      this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
      this.camera.position.set(0, 1.05, 3.9);
      this.camera.lookAt(0, 0.72, 0);
      this.crowd = new CrowdManager3D(this.scene);
      this.time = 0;
      this.w = 0;
      this.h = 0;
    }

    setLook(look) { this.crowd.setLook(look); }

    render(dt) {
      const w = this.canvas.clientWidth;
      const h = this.canvas.clientHeight;
      if (!w || !h || !this.crowd.kit) return;
      if (w !== this.w || h !== this.h) {
        this.w = w;
        this.h = h;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
      }
      this.time += dt;
      this.crowd.updateCrowd(1, 0, 0, this.time * 0.55, 'running');
      // 앞모습을 오래, 뒷모습도 가끔 보여 준다.
      const t = (this.time % 9) / 9;
      const spin = t > 0.7 ? ((t - 0.7) / 0.3) * Math.PI * 2 : 0;
      this.crowd.crowdGroup.rotation.y = Math.sin(this.time * 0.9) * 0.3 + spin;
      this.renderer.render(this.scene, this.camera);
    }
  }

  // ============================================================
  // 7. Obstacles3D (4종 3D 장애물: 망치, 톱니, 가시, 싱크홀)
  // ============================================================
  class Obstacles3D {
    static _mat(color, emissive = 0.12) {
      const c = new THREE.Color(color);
      return new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0, emissive: c.clone().multiplyScalar(emissive) });
    }

    static _mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    }

    // 흔들리는 뿅망치
    static createHammer(x, z) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      const white = this._mat('#fff4fa');
      const pink = this._mat('#ff7eb0');
      const yellow = this._mat('#ffd75e');

      // 사탕 기둥
      const poleGeo = new THREE.CylinderGeometry(0.13, 0.13, 4.5, 12);
      this._mesh(group, poleGeo, white, -3.95, 2.25, 0);
      this._mesh(group, poleGeo, white, 3.95, 2.25, 0);
      const beamGeo = new THREE.CylinderGeometry(0.13, 0.13, 8, 12);
      beamGeo.rotateZ(Math.PI / 2);
      this._mesh(group, beamGeo, pink, 0, 4.4, 0);

      const pivotPoint = new THREE.Group();
      pivotPoint.position.set(0, 4.2, 0);
      const shaftGeo = new THREE.CylinderGeometry(0.09, 0.09, 3.2, 10);
      this._mesh(pivotPoint, shaftGeo, yellow, 0, -1.6, 0);
      const headGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.3, 20);
      headGeo.rotateZ(Math.PI / 2);
      this._mesh(pivotPoint, headGeo, pink, 0, -3.2, 0);
      const capGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.22, 20);
      capGeo.rotateZ(Math.PI / 2);
      this._mesh(pivotPoint, capGeo, yellow, -0.72, -3.2, 0);
      this._mesh(pivotPoint, capGeo, yellow, 0.72, -3.2, 0);
      group.add(pivotPoint);

      group.userData = {
        type: 'hammer', pivotPoint,
        swingSpeed: 2.2 + Math.random() * 0.8,
        swingPhase: Math.random() * Math.PI,
        width: 1.6, depth: 1.0, hit: false
      };
      return group;
    }

    // 좌우로 구르는 톱니 쿠키
    static createSawBlade(x, z, trackWidth) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      const spinner = new THREE.Group();
      spinner.position.y = 1.0;
      group.add(spinner);

      const cookie = this._mat('#f2b880');
      const cream = this._mat('#ff9cc2');
      const discGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.3, 24);
      discGeo.rotateX(Math.PI / 2);
      this._mesh(spinner, discGeo, cookie);
      const creamGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.4, 24);
      creamGeo.rotateX(Math.PI / 2);
      this._mesh(spinner, creamGeo, cream);
      const bumpGeo = new THREE.SphereGeometry(0.2, 10, 8);
      const chipGeo = new THREE.SphereGeometry(0.07, 8, 6);
      const chips = [this._mat('#ffffff'), this._mat('#8fd8ff'), this._mat('#ffe27a')];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this._mesh(spinner, bumpGeo, cookie, Math.cos(a) * 0.84, Math.sin(a) * 0.84, 0);
        this._mesh(spinner, chipGeo, chips[i % 3], Math.cos(a) * 0.4, Math.sin(a) * 0.4, -0.2);
      }

      group.userData = {
        type: 'saw', spinner,
        moveSpeed: 3.0 + Math.random() * 1.5,
        dir: Math.random() < 0.5 ? 1 : -1,
        minX: -trackWidth / 2 + 1.2, maxX: trackWidth / 2 - 1.2,
        width: 1.8, depth: 0.8, hit: false
      };
      return group;
    }

    // 뾰족 사탕 밭
    static createSpikes(x, z) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      this._mesh(group, new THREE.BoxGeometry(2.4, 0.12, 1.8), this._mat('#b48be8'), 0, 0.06, 0);
      const spikeMat = this._mat('#ff6f91', 0.2);
      const spikeGeo = new THREE.ConeGeometry(0.17, 0.62, 10);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const px = -0.9 + c * 0.6;
          const pz = -0.6 + r * 0.6;
          this._mesh(group, spikeGeo, spikeMat, px, 0.42, pz);
        }
      }
      group.userData = { type: 'spikes', width: 2.4, depth: 1.8, hit: false };
      return group;
    }

    // 빙글빙글 구멍
    static createSinkhole(x, z) {
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      const radius = 1.35;
      const rings = ['#8f6ad6', '#7650bd', '#5d3aa3'];
      rings.forEach((color, i) => {
        const hole = new THREE.Mesh(new THREE.CircleGeometry(radius * (1 - i * 0.28), 28), new THREE.MeshBasicMaterial({ color }));
        hole.rotation.x = -Math.PI / 2;
        hole.position.y = 0.04 + i * 0.015;
        group.add(hole);
      });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.12, 8, 28), this._mat('#ff9cc2', 0.25));
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.06;
      group.add(rim);
      group.userData = { type: 'sinkhole', width: radius * 2, depth: radius * 2, hit: false };
      return group;
    }

    static updateObstacle(obsGroup, dt, timer) {
      const d = obsGroup.userData;
      if (d.type === 'hammer') {
        d.pivotPoint.rotation.z = Math.sin(timer * d.swingSpeed + d.swingPhase) * (Math.PI * 0.38);
      } else if (d.type === 'saw') {
        obsGroup.position.x += d.dir * d.moveSpeed * dt;
        if (obsGroup.position.x > d.maxX) { obsGroup.position.x = d.maxX; d.dir = -1; }
        if (obsGroup.position.x < d.minX) { obsGroup.position.x = d.minX; d.dir = 1; }
        d.spinner.rotation.z = -obsGroup.position.x;
      } else if (d.type === 'sinkhole') {
        const scale = 1.0 + Math.sin(timer * 5) * 0.04;
        obsGroup.scale.set(scale, 1, scale);
      }
    }

    // 군단 중심(x)이 장애물에 닿는지. 망치는 머리가 낮게 내려온 위치로만 판정한다.
    static touches(obsGroup, x, crowdRadius) {
      const d = obsGroup.userData;
      let centerX = obsGroup.position.x;
      if (d.type === 'hammer') {
        const a = d.pivotPoint.rotation.z;
        if (4.2 - Math.cos(a) * 3.2 > 1.75) return false;
        centerX += Math.sin(a) * 3.2;
      }
      return Math.abs(x - centerX) < d.width * 0.42 + crowdRadius;
    }
  }

  // ============================================================
  // 8. GameEngine3D (Three.js 3D 엔진)
  // ============================================================
  const GameState = {
    READY: 'READY',
    RUNNING: 'RUNNING',
    STAIR_PHASE: 'STAIR_PHASE',
    CINEMATIC_CHEST: 'CINEMATIC_CHEST',
    VICTORY: 'VICTORY',
    GAME_OVER: 'GAME_OVER'
  };

  // 스테이지마다 돌아가며 쓰는 파스텔 테마
  const THEMES = [
    { name: '딸기 동산', sky: ['#8fd6ff', '#ffe3f0'], ground: '#bdeeb0', road: ['#ffc4db', '#ffd9e8'], rail: '#ff8fb8', trees: ['#ff9cc4', '#ffb7d3', '#ff86ad'] },
    { name: '솜사탕 하늘', sky: ['#b9b4ff', '#ffe6f7'], ground: '#ffd6ec', road: ['#d5c6ff', '#e4daff'], rail: '#b79cf0', trees: ['#c7b0ff', '#ffb3dc', '#a8dcff'] },
    { name: '민트 숲', sky: ['#86e0ea', '#f2fff0'], ground: '#a9ebcb', road: ['#ffe3a6', '#fff0c9'], rail: '#5fcfae', trees: ['#7fe0b8', '#ffd27f', '#ffa9c6'] },
    { name: '복숭아 노을', sky: ['#ffb3a7', '#fff0cc'], ground: '#ffe0b0', road: ['#ffc7b0', '#ffdccb'], rail: '#ff9a76', trees: ['#ffb085', '#ff94a8', '#ffd36e'] }
  ];

  const FEVER_NEED = 15;
  const FEVER_TIME = 5;
  const MAGNET_TIME = 6;
  const PICKUP_RADIUS = 0.9;

  class GameEngine3D {
    constructor(container, onGameEndCallback, onHudUpdateCallback) {
      this.container = container;
      this.onGameEnd = onGameEndCallback || (() => { });
      this.onHudUpdate = onHudUpdateCallback || (() => { });

      this.width = this.container.clientWidth || 400;
      this.height = this.container.clientHeight || 700;

      this.trackWidth = 8.0;
      this.trackLength = 450.0; // 도로 대폭 연장

      this.playerX = 0;
      this.targetPlayerX = 0;
      this.playerZ = 0;
      this.crowdCount = 1;

      this.state = GameState.READY;
      this.runTimer = 0;
      this.config = null;
      this.stage = 1;
      this.age = 8;

      this.isDragging = false;
      this.dragStartX = 0;
      this.dragPlayerStartX = 0;
      this.keys = { left: false, right: false };

      this.gates = [];
      this.obstacles = [];
      this.stairs = [];
      this.stairIndex = 0;
      this.stairTimer = 0;

      this.cinematicTimer = 0;
      this.cinematicStage = 0;
      this.chestLidPivot = null;
      this.chestLight = null;
      this.floatingCrown = null; // 상자에서 나와 머리에 씌워질 왕관
      this.coins3D = [];
      this.shakeIntensity = 0;
      this.isPaused = false;
      this.pickups = [];
      this.pendingResult = null; // { delay, data } : 연출 뒤에 보여 줄 결과
      this._resetRunItems();

      this.particles = new ParticleSystem();

      this._initThreeScene();
      this._bindEvents();
    }

    _initThreeScene() {
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(54, this.width / this.height, 0.5, 350);
      this.cameraTarget = new THREE.Vector3(0, 1.5, 8);
      this.camera.position.set(0, 6.5, -7.5);
      this.camera.lookAt(this.cameraTarget);

      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(this.width, this.height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;

      this.renderer.domElement.id = 'game-webgl-canvas';
      this.container.appendChild(this.renderer.domElement);

      this.scene.add(new THREE.HemisphereLight(0xffffff, 0xffe0ec, 0.7));

      this.dirLight = new THREE.DirectionalLight(0xfffaf0, 0.32);
      this.dirLight.castShadow = true;
      const cam = this.dirLight.shadow.camera;
      cam.left = -12; cam.right = 12; cam.top = 26; cam.bottom = -12; cam.near = 1; cam.far = 60;
      this.scene.add(this.dirLight.target); // 씬에 넣어야 target 이동이 반영된다
      this.dirLight.shadow.mapSize.width = 1024;
      this.dirLight.shadow.mapSize.height = 1024;
      this.scene.add(this.dirLight);

      this.crowdManager = new CrowdManager3D(this.scene);

      // 하트 보호막 비눗방울
      this.shieldBubble = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        new THREE.MeshBasicMaterial({ color: 0xff8fc0, transparent: true, opacity: 0.28, depthWrite: false })
      );
      this.shieldBubble.visible = false;
      this.scene.add(this.shieldBubble);
    }

    resize(width, height) {
      if (!width || !height || width <= 0 || height <= 0) return;
      this.width = width;
      this.height = height;
      if (this.camera && this.renderer) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
      }
    }

    _resetRunItems() {
      this.candyCount = 0;
      this.candyGold = 0;
      this.feverGauge = 0;
      this.feverTime = 0;
      this.magnetTime = 0;
      this.hasShield = false;
      this.hits = 0;
    }

    _applyTheme() {
      this.theme = THEMES[(this.stage - 1) % THEMES.length];
      const canvas = document.createElement('canvas');
      canvas.width = 8; canvas.height = 256;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, this.theme.sky[0]);
      grad.addColorStop(0.55, this.theme.sky[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 8, 256);
      if (this.scene.background && this.scene.background.dispose) this.scene.background.dispose();
      this.scene.background = new THREE.CanvasTexture(canvas);
      this.scene.fog = new THREE.Fog(this.theme.sky[1], 45, 150);
    }

    _clearCoins() {
      for (const c of this.coins3D) this.scene.remove(c);
      if (this.coins3D.length) {
        this.coins3D[0].geometry.dispose();
        this.coins3D[0].material.dispose();
      }
      this.coins3D = [];
    }

    // 로비로 나갈 때: 진행과 예약된 결과를 모두 멈춘다.
    stop() {
      this.state = GameState.READY;
      this.isPaused = false;
      this.isDragging = false;
      this.pendingResult = null;
      this.particles.reset();
    }

    _emitHud(progress) {
      this.onHudUpdate({
        count: this.crowdCount,
        progress,
        stage: this.stage,
        targetGoal: this.config.targetCrowdGoal,
        candy: this.candyCount,
        gauge: this.feverTime > 0 ? this.feverTime / FEVER_TIME : this.feverGauge / FEVER_NEED,
        fever: this.feverTime > 0,
        shield: this.hasShield,
        magnet: Math.ceil(this.magnetTime)
      });
    }

    startLevel(user, stage = 1) {
      this.stage = stage;
      this.age = user ? user.age : 8;
      this.config = DifficultyManager.getConfig(this.age, this.stage);

      this.crowdManager.setLook(lookFromUser(user));
      this._applyTheme();
      this._resetRunItems();
      this._clearCoins();
      this.isPaused = false;
      this.isDragging = false;
      this.pendingResult = null;
      this.shakeIntensity = 0;
      this.groundY = 0;

      this.playerX = 0;
      this.targetPlayerX = 0;
      this.playerZ = 0;
      this.crowdCount = 1;
      this.state = GameState.RUNNING;
      this.runTimer = 0;
      this.stairIndex = 0;
      this.stairTimer = 0;
      this.cinematicTimer = 0;
      this.cinematicStage = 0;
      this.keys = { left: false, right: false };
      this.particles.reset();

      this.crowdManager.crowdGroup.rotation.set(0, 0, 0);
      this.crowdManager.setLeadCrown(false);

      this.camera.position.set(0, 6.0, -8.5);
      this.cameraTarget.set(0, 1.2, 6.0);
      this.camera.lookAt(this.cameraTarget);

      this._buildTrack3D();

      const change = DifficultyManager.getStageRamp(this.age, this.stage).change;
      const notice = change === 'speed' ? '⚡ 더 빨라졌어요!'
        : change === 'gap' ? '🚪 문이 가까워졌어요!'
        : this.gates[0].style.mixed ? '🎨 숫자를 봐요!' : null;
      if (notice) this.particles.spawnFloatingText(this.width / 2, this.height * 0.6, notice, '#ffffff');

      this._emitHud(0);
    }

    _buildTrack3D() {
      if (this.trackGroup) {
        this.scene.remove(this.trackGroup);
        disposeTree(this.trackGroup);
      }
      this.trackGroup = new THREE.Group();
      this.scene.add(this.trackGroup);

      this.gates = [];
      this.obstacles = [];
      this.pickups = [];
      this.stairs = [];
      this._buildScenery();

      // 바닥
      const roadGeo = new THREE.BoxGeometry(this.trackWidth, 0.4, this.trackLength);
      const roadMat = new THREE.MeshStandardMaterial({ map: this._createRoadTexture(), roughness: 0.9 });
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.position.set(0, -0.2, this.trackLength / 2);
      road.receiveShadow = true;
      this.trackGroup.add(road);

      // 레일
      const railMat = new THREE.MeshStandardMaterial({ color: this.theme.rail, emissive: this.theme.rail, emissiveIntensity: 0.2 });
      const railGeo = new THREE.BoxGeometry(0.2, 0.35, this.trackLength);
      const leftRail = new THREE.Mesh(railGeo, railMat);
      leftRail.position.set(-this.trackWidth / 2, 0.05, this.trackLength / 2);
      const rightRail = new THREE.Mesh(railGeo, railMat);
      rightRail.position.set(this.trackWidth / 2, 0.05, this.trackLength / 2);
      this.trackGroup.add(leftRail);
      this.trackGroup.add(rightRail);

      // 게이트 & 4종 장애물 (승리 가능 승리 경로 100% 보장 생성)
      const { gatePairsCount, obstacleSpawnRate, stairStepsCount } = this.config;
      const gateInterval = this.trackLength / (gatePairsCount + 1);
      const validatedGatePairs = DifficultyManager.generateValidatedTrackGates(this.age, this.stage);

      for (let i = 1; i <= gatePairsCount; i++) {
        const z = i * gateInterval;
        const pair = validatedGatePairs[i - 1] || DifficultyManager.generateGatePair(this.age, this.stage, i);
        const style = DifficultyManager.pickGateStyle(this.age, pair);
        const gateMesh = this._createGate3DMesh(pair, z, style);
        this.trackGroup.add(gateMesh);

        this.gates.push({
          id: `gate_${i}`,
          z,
          left: { ...pair.left, passed: false },
          right: { ...pair.right, passed: false },
          meshGroup: gateMesh,
          style,
          passed: false
        });

        this._spawnPickups(i, z, gateInterval, gatePairsCount);

        // 첫 구간은 친구가 적어 장애물을 두지 않는다.
        if (Math.random() < obstacleSpawnRate && i > 1 && i < gatePairsCount) {
          const obsZ = z + gateInterval * 0.52;
          const types = ['hammer', 'saw', 'spikes', 'sinkhole'];
          const chosen = types[Math.floor(Math.random() * types.length)];
          let obsMesh;

          if (chosen === 'hammer') {
            obsMesh = Obstacles3D.createHammer(0, obsZ);
          } else if (chosen === 'saw') {
            obsMesh = Obstacles3D.createSawBlade(0, obsZ, this.trackWidth);
          } else if (chosen === 'spikes') {
            const x = (Math.random() - 0.5) * (this.trackWidth * 0.5);
            obsMesh = Obstacles3D.createSpikes(x, obsZ);
          } else {
            const x = (Math.random() - 0.5) * (this.trackWidth * 0.4);
            obsMesh = Obstacles3D.createSinkhole(x, obsZ);
          }
          this.trackGroup.add(obsMesh);
          this.obstacles.push(obsMesh);
        }
      }

      // [요구사항 4] 7색 무지개 3D 입체 계단 (7 Rainbow Steps)
      const stairBaseZ = this.trackLength + 4.0;
      const stepDepth = 5.0;
      const stepHeight = 0.85;

      // 빨, 주, 노, 초, 파, 남, 보

      for (let s = 0; s < stairStepsCount; s++) {
        const multiplier = 1.0 + (s + 1) * 0.5;
        const stairZ = stairBaseZ + s * stepDepth;
        const stairY = (s + 1) * stepHeight;
        const stepColor = RAINBOW[s % RAINBOW.length].stair;

        const stepGeo = new THREE.BoxGeometry(this.trackWidth * 0.92, stairY, stepDepth);
        const stepMat = new THREE.MeshStandardMaterial({
          color: stepColor,
          roughness: 0.6,
          emissive: stepColor,
          emissiveIntensity: 0.12
        });
        const stepMesh = new THREE.Mesh(stepGeo, stepMat);
        stepMesh.position.set(0, stairY / 2, stairZ + stepDepth / 2);
        stepMesh.receiveShadow = true;
        this.trackGroup.add(stepMesh);

        // 계단 윗면 네온 테두리
        const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(this.trackWidth * 0.92, 0.05, stepDepth));
        const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
        const edge = new THREE.LineSegments(edgeGeo, edgeMat);
        edge.position.set(0, stairY + 0.03, stairZ + stepDepth / 2);
        this.trackGroup.add(edge);

        const sprite = this._createMultiplierSprite(`×${multiplier.toFixed(1)}`);
        sprite.position.set(0, stairY - 0.42, stairZ - 0.12);
        sprite.scale.set(2.2, 0.82, 1);
        this.trackGroup.add(sprite);

        // [요구사항 3] 계단 윗면(밟는 쪽) 차감 인원수 대형 라벨
        const treadLabel = this._createStairTreadCostLabel(this.config.stairCostPerStep, multiplier);
        treadLabel.position.set(0, stairY + 0.07, stairZ + stepDepth * 0.5);
        this.trackGroup.add(treadLabel);

        this.stairs.push({
          index: s,
          z: stairZ + stepDepth * 0.5,
          y: stairY,
          multiplier,
          color: stepColor,
          mesh: stepMesh,
          mat: stepMat,
          cleared: false
        });
      }

      // [요구사항 5] 골 플랫폼 & 보물상자
      const finalStairY = stairStepsCount * stepHeight;
      const goalPlatformZ = stairBaseZ + stairStepsCount * stepDepth;
      const goalPlatformLength = 22.0;

      const goalGeo = new THREE.BoxGeometry(this.trackWidth * 1.1, finalStairY, goalPlatformLength);
      const goalMat = new THREE.MeshStandardMaterial({ color: 0xffd3e4, roughness: 0.8, emissive: 0xffd3e4, emissiveIntensity: 0.06 });
      const goalPlatform = new THREE.Mesh(goalGeo, goalMat);
      goalPlatform.position.set(0, finalStairY / 2, goalPlatformZ + goalPlatformLength / 2);
      goalPlatform.receiveShadow = true;
      this.trackGroup.add(goalPlatform);

      // 플랫폼 바닥 황금 네온 라인들
      for (let l = 1; l <= 6; l++) {
        const stripeGeo = new THREE.BoxGeometry(this.trackWidth * 0.95, 0.05, 0.4);
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(0, finalStairY + 0.03, goalPlatformZ + l * 3.2);
        this.trackGroup.add(stripe);
      }

      const chestZ = goalPlatformZ + 16.5;
      this._createTreasureChest3D(0, finalStairY, chestZ);
      this.goalPlatformZ = goalPlatformZ;
      this.goalPlatformY = finalStairY;
      this.chestZ = chestZ;
    }

    _createRoadTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = this.theme.road[0];
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = this.theme.road[1];
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const x of [64, 192]) {
        ctx.setTransform(-1, 0, 0, -2.2, x, 192); // 달리는 방향에서 바로 보이게 뒤집고, 납작해지는 만큼 길게
        ctx.fillText('♥', 0, 0);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, this.trackLength / this.trackWidth);
      tex.anisotropy = 4;
      return tex;
    }

    // 들판, 하트 나무, 구름 (개수가 많아 InstancedMesh로 한 번에 그린다)
    _buildScenery() {
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(400, this.trackLength + 400),
        new THREE.MeshLambertMaterial({ color: this.theme.ground })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(0, -0.42, this.trackLength / 2 + 60);
      this.trackGroup.add(ground);

      const put = new THREE.Object3D();
      const instanced = (geo, mat, n, place) => {
        const mesh = new THREE.InstancedMesh(geo, mat, n);
        mesh.frustumCulled = false;
        for (let i = 0; i < n; i++) {
          put.rotation.set(0, 0, 0);
          const color = place(i, put);
          put.updateMatrix();
          mesh.setMatrixAt(i, put.matrix);
          if (color) mesh.setColorAt(i, new THREE.Color(color));
        }
        this.trackGroup.add(mesh);
      };

      const trees = [];
      const count = Math.floor(this.trackLength / 5.5);
      for (let i = 0; i < count; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        trees.push({
          x: side * (6.8 + Math.random() * 7), z: i * 5.5 + Math.random() * 3,
          k: 0.8 + Math.random() * 0.6, color: this.theme.trees[i % 3]
        });
      }
      // 계단 뒤쪽 배경 (가로 시점 카메라가 있는 -x 쪽은 비운다)
      for (let i = 0; i < 12; i++) {
        trees.push({ x: 9 + Math.random() * 9, z: this.trackLength + i * 6, k: 1 + Math.random() * 0.7, color: this.theme.trees[i % 3] });
      }
      const trunk = new THREE.CylinderGeometry(0.16, 0.22, 1.7, 8);
      instanced(trunk, new THREE.MeshLambertMaterial({ color: 0xfff3e6 }), trees.length, (i, o) => {
        const t = trees[i];
        o.position.set(t.x, 0.85 * t.k - 0.4, t.z);
        o.scale.set(t.k, t.k, t.k);
      });
      instanced(extrude(heartShape(1.15), 0.5, 0.15), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a2630 }), trees.length, (i, o) => {
        const t = trees[i];
        o.position.set(t.x, 2.6 * t.k - 0.4, t.z);
        o.scale.set(t.k, t.k, t.k);
        o.rotation.y = (i % 5 - 2) * 0.12;
        return t.color;
      });

      const puffs = [];
      for (let i = 0; i < 26; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const cx = side * (16 + Math.random() * 26);
        const cy = 11 + Math.random() * 9;
        const cz = i * 21 + Math.random() * 10;
        for (let p = 0; p < 4; p++) puffs.push([cx + (p - 1.5) * 2.1, cy + (p % 2) * 0.8, cz + Math.random(), 1.5 + (p % 3) * 0.5]);
      }
      instanced(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }), puffs.length, (i, o) => {
        const [x, y, z, r] = puffs[i];
        o.position.set(x, y, z);
        o.scale.set(r * 1.3, r * 0.85, r);
      });
    }

    // 별사탕 줄과 보호막·자석을 게이트 사이에 놓는다.
    _spawnPickups(i, gateZ, interval, gateCount) {
      if (i === 1) {
        const std = (color, k) => new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: k });
        this.pickupKit = {
          star: extrude(starShape(0.34), 0.12, 0.05),
          heart: extrude(heartShape(0.42), 0.2, 0.06),
          arc: new THREE.TorusGeometry(0.36, 0.13, 10, 18, Math.PI),
          tip: new THREE.CylinderGeometry(0.13, 0.13, 0.3, 12),
          starMats: [std(0xffd23f, 0.35), std(0xff9ad0, 0.35), std(0x8fd8ff, 0.35)],
          red: std(0xff5f8f, 0.35),
          white: std(0xffffff, 0.2)
        };
        // 보호막과 자석은 한 판에 적어도 하나씩 나온다.
        this.shieldAt = 2 + Math.floor(Math.random() * 3);
        this.magnetAt = this.shieldAt + 2 + Math.floor(Math.random() * 2);
      }
      const lanes = [-2.2, 0, 2.2];
      const lane = lanes[Math.floor(Math.random() * 3)];
      const wave = Math.random() < 0.4;
      const gap = Math.min(1.5, (interval * 0.28) / 5);
      const line = (startZ, x) => {
        for (let n = 0; n < 5; n++) {
          const px = wave ? x * 0.6 + Math.sin(n * 0.9) * 1.1 : x;
          this._addPickup('candy', px, startZ + n * gap, i + n);
        }
      };
      line(gateZ + interval * 0.14, lane);

      const special = i === this.shieldAt ? 'shield' : (i === this.magnetAt ? 'magnet' : (i > 6 && Math.random() < 0.12 ? 'shield' : null));
      if (special) this._addPickup(special, lanes[Math.floor(Math.random() * 3)], gateZ + interval * 0.74, 0);
      else if (i < gateCount && Math.random() < 0.55) line(gateZ + interval * 0.66, lanes[Math.floor(Math.random() * 3)]);
    }

    _addPickup(type, x, z, n) {
      const kit = this.pickupKit;
      let mesh;
      if (type === 'candy') mesh = new THREE.Mesh(kit.star, kit.starMats[n % 3]);
      else if (type === 'shield') mesh = new THREE.Mesh(kit.heart, kit.red);
      else {
        mesh = new THREE.Group();
        mesh.add(new THREE.Mesh(kit.arc, kit.red));
        for (const side of [-1, 1]) {
          const tip = new THREE.Mesh(kit.tip, kit.white);
          tip.position.set(side * 0.36, -0.15, 0);
          mesh.add(tip);
        }
      }
      if (type !== 'candy') mesh.scale.set(1.35, 1.35, 1.35);
      mesh.position.set(x, 0.9, z);
      this.trackGroup.add(mesh);
      this.pickups.push({ type, mesh, taken: false });
    }

    _createGate3DMesh(pair, z, style) {
      const group = new THREE.Group();
      group.position.set(0, 0, z);
      const halfW = this.trackWidth / 4;
      const gateW = this.trackWidth * 0.46;
      const gateH = 3.6;

      // 카메라가 +Z를 볼 때: 3D 상에서 +X는 화면 왼쪽, -X는 화면 오른쪽!
      const left = this._createGatePanelMesh(pair.left, gateW, gateH, style.left);
      left.position.set(halfW, gateH / 2, 0);
      group.add(left);

      const right = this._createGatePanelMesh(pair.right, gateW, gateH, style.right);
      right.position.set(-halfW, gateH / 2, 0);
      group.add(right);

      return group;
    }

    _createGatePanelMesh(gateInfo, width, height, { color, heart: hasHeart }) {
      const group = new THREE.Group();

      const panelGeo = new THREE.BoxGeometry(width, height, 0.15);
      const panelMat = new THREE.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: 0.72,
        roughness: 0.4,
        emissive: color,
        emissiveIntensity: 0.2,
        depthWrite: false
      });
      const panel = new THREE.Mesh(panelGeo, panelMat);
      group.add(panel);

      const sprite = this._createTextSprite(gateInfo.text);
      // 카메라는 -z 쪽에 있으므로 글자를 판 앞(-z)에 둔다.
      sprite.position.set(0, 0, -0.2);
      sprite.scale.set(width * 0.9, width * 0.45, 1);
      sprite.renderOrder = 2;
      group.add(sprite);

      const frameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.15 });
      const postGeo = new THREE.CylinderGeometry(0.1, 0.1, height, 10);
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, frameMat);
        post.position.set(side * width / 2, 0, 0);
        group.add(post);
      }
      const barGeo = new THREE.CylinderGeometry(0.1, 0.1, width, 10);
      barGeo.rotateZ(Math.PI / 2);
      const bar = new THREE.Mesh(barGeo, frameMat);
      bar.position.y = height / 2;
      group.add(bar);
      if (hasHeart) {
        const heart = new THREE.Mesh(extrude(heartShape(0.36), 0.14, 0.05), new THREE.MeshStandardMaterial({ color: 0xff6fa5, emissive: 0xff6fa5, emissiveIntensity: 0.3 }));
        heart.position.y = height / 2 + 0.25;
        group.add(heart);
      }
      return group;
    }

    _createTextSprite(text) {
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.font = '900 84px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#7a2150'; ctx.strokeText(text, 128, 64);
      ctx.fillStyle = '#ffffff'; ctx.fillText(text, 128, 64);
      const texture = new THREE.CanvasTexture(canvas);
      return new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    }

    _createMultiplierSprite(text) {
      const canvas = document.createElement('canvas');
      canvas.width = 256; canvas.height = 96;
      const ctx = canvas.getContext('2d');
      ctx.font = '900 58px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#7a2150'; ctx.strokeText(text, 128, 48);
      ctx.fillStyle = '#fff3b0'; ctx.fillText(text, 128, 48);
      const texture = new THREE.CanvasTexture(canvas);
      return new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    }

    /**
     * [요구사항 3] 계단 밟는 윗면에 배치되는 대형 소모 인원수 라벨
     */
    _createStairTreadCostLabel(cost, multiplier) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');

      // 흰 말랑 카드
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(16, 16, 480, 224, 28);
      } else {
        ctx.rect(16, 16, 480, 224);
      }
      ctx.fill();

      ctx.lineWidth = 12;
      ctx.strokeStyle = '#ff9cc2';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 92px sans-serif';
      ctx.fillStyle = '#d81b60';
      ctx.fillText(`-${cost}명`, 256, 96);

      ctx.font = '800 48px sans-serif';
      ctx.fillStyle = '#7a2150';
      ctx.fillText(`보너스 ×${multiplier.toFixed(1)}`, 256, 182);

      const texture = new THREE.CanvasTexture(canvas);
      const planeGeo = new THREE.PlaneGeometry(4.6, 2.3);
      const planeMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(planeGeo, planeMat);
      // 카메라가 +z를 보므로 180도 돌려야 글자가 바로 보인다.
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = Math.PI;
      mesh.rotation.x = -Math.PI / 2;
      return mesh;
    }

    _createTreasureChest3D(x, y, z) {
      const chestGroup = new THREE.Group();
      chestGroup.position.set(x, y, z);

      const chestMat = new THREE.MeshStandardMaterial({ color: 0xff8fb8, roughness: 0.5, emissive: 0xff8fb8, emissiveIntensity: 0.12 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xffd45e, roughness: 0.35, emissive: 0xffb300, emissiveIntensity: 0.2, side: THREE.DoubleSide });

      const bodyGeo = new THREE.BoxGeometry(2.4, 1.3, 1.6);
      const box = new THREE.Mesh(bodyGeo, chestMat);
      box.position.y = 0.65;
      chestGroup.add(box);

      const trimGeo = new THREE.BoxGeometry(2.45, 0.2, 1.65);
      const trim = new THREE.Mesh(trimGeo, goldTrimMat);
      trim.position.y = 1.25;
      chestGroup.add(trim);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 1.3, 0.8);
      const lidGeo = new THREE.CylinderGeometry(0.8, 0.8, 2.4, 16, 1, false, 0, Math.PI);
      lidGeo.rotateZ(Math.PI / 2);
      lidGeo.translate(0, 0, -0.8);
      const lidMesh = new THREE.Mesh(lidGeo, goldTrimMat);
      lidPivot.add(lidMesh);
      chestGroup.add(lidPivot);
      this.chestLidPivot = lidPivot;

      this.chestLight = new THREE.PointLight(0xffe600, 0, 15);
      this.chestLight.position.set(0, 1.8, 0);
      chestGroup.add(this.chestLight);

      // [요구사항 5] 상자에서 날아올라 머리에 씌워질 황금 로열 크라운
      this.floatingCrown = Stickman3D.createRoyalCrown(THREE);
      this.floatingCrown.position.set(0, 0.75, 0);
      this.floatingCrown.scale.set(1.4, 1.4, 1.4);
      this.floatingCrown.visible = false;
      chestGroup.add(this.floatingCrown);

      this.trackGroup.add(chestGroup);
      this.chestGroup = chestGroup;
    }

    _bindEvents() {
      const dom = this.renderer.domElement;

      const onPointerDown = (e) => {
        if (this.state !== GameState.RUNNING) return;
        this.isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        this.dragStartX = clientX;
        this.dragPlayerStartX = this.targetPlayerX;
      };

      const onPointerMove = (e) => {
        if (!this.isDragging || this.state !== GameState.RUNNING) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const deltaX = clientX - this.dragStartX;
        const sensitivity = 0.024;
        const halfLimit = this.trackWidth / 2 - 0.8;
        this.targetPlayerX = Math.max(-halfLimit, Math.min(halfLimit, this.dragPlayerStartX + deltaX * sensitivity));
      };

      const onPointerUp = () => { this.isDragging = false; };

      dom.addEventListener('mousedown', onPointerDown);
      window.addEventListener('mousemove', onPointerMove);
      window.addEventListener('mouseup', onPointerUp);

      dom.addEventListener('touchstart', onPointerDown, { passive: true });
      window.addEventListener('touchmove', onPointerMove, { passive: true });
      window.addEventListener('touchend', onPointerUp);
      window.addEventListener('touchcancel', onPointerUp);

      window.addEventListener('blur', () => this.releaseInput());

      // 키보드 조작
      window.addEventListener('keydown', (e) => {
        if (this.state !== GameState.RUNNING) return;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') { this.keys.left = true; e.preventDefault(); }
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') { this.keys.right = true; e.preventDefault(); }
      });

      window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      });
    }

    releaseInput() {
      this.keys = { left: false, right: false };
      this.isDragging = false;
    }

    update(dt) {
      if (this.state === GameState.READY || this.isPaused) return;

      if (this.pendingResult) {
        this.pendingResult.delay -= dt;
        if (this.pendingResult.delay <= 0) {
          const { data } = this.pendingResult;
          this.pendingResult = null;
          this.onGameEnd(data);
        }
      }

      this.runTimer += dt;
      this.particles.update(dt);

      for (const obs of this.obstacles) {
        Obstacles3D.updateObstacle(obs, dt, this.runTimer);
      }

      if (this.state === GameState.RUNNING) {
        const halfLimit = this.trackWidth / 2 - 0.8;
        const lateralSpeed = 9.0;
        if (this.keys.left) this.targetPlayerX = Math.max(-halfLimit, this.targetPlayerX - lateralSpeed * dt);
        if (this.keys.right) this.targetPlayerX = Math.min(halfLimit, this.targetPlayerX + lateralSpeed * dt);

        this.playerX += (this.targetPlayerX - this.playerX) * Math.min(1, dt * 14);

        const forward3DSpeed = this.config.forwardSpeed * 0.085;
        const prevZ = this.playerZ;
        this.playerZ += forward3DSpeed * dt;

        // 카메라가 +Z를 볼 때 화면상 좌우와 일치시키기 위해 3D X좌표는 -playerX로 배치
        const worldX = -this.playerX;

        // 카메라 백뷰 추적
        this.camera.position.set(worldX * 0.35, 6.0, this.playerZ - 8.5);
        this.cameraTarget.set(worldX * 0.7, 1.2, this.playerZ + 6.0);
        this.camera.lookAt(this.cameraTarget);

        this.crowdManager.updateCrowd(this.crowdCount, worldX, this.playerZ, this.runTimer, 'running');

        // 요정 별빛 가루 트레일 분출
        if (Math.random() < 0.35) {
          const screenPos = this._toScreenPos(worldX, 0.5, this.playerZ - 0.4);
          if (screenPos.visible) {
            const aura = AURA_SHAPES[this.crowdManager.kit.look.aura];
            if (this.feverTime > 0) this.particles.spawnShapes(screenPos.x, screenPos.y, 2, '★', ['#ff5f9e', '#ffb300', '#3fbf7f', '#3fa9f5', '#a879ff']);
            else if (aura) this.particles.spawnShapes(screenPos.x, screenPos.y, 1, aura.shape, aura.colors);
            else this.particles.spawnFairyDust(screenPos.x, screenPos.y, 2);
          }
        }

        this._updatePickups(dt, prevZ);
        this._checkGateCollisions();
        if (this.state === GameState.RUNNING) this._checkObstacleCollisions(prevZ);
        this._emitHud(Math.min(100, Math.floor((this.playerZ / this.trackLength) * 100)));
        if (this.state !== GameState.RUNNING) return;

        if (this.playerZ >= this.trackLength) {
          this.state = GameState.STAIR_PHASE;
          this.stairIndex = 0;
          this.stairTimer = 0;
          this.targetPlayerX = 0;
          this.feverTime = 0;
          this.magnetTime = 0;
          this._emitHud(100);
        }
      } else if (this.state === GameState.STAIR_PHASE) {
        this._updateStairPhase(dt);
      } else if (this.state === GameState.CINEMATIC_CHEST) {
        this._updateCinematicChest(dt);
      } else if (this.state === GameState.VICTORY) {
        this.crowdManager.updateCrowd(this.crowdCount, 0, this.playerZ, this.runTimer, 'cheering', this.groundY);
      }

      // 빛과 그림자가 군단을 따라간다.
      const lightY = this.groundY || 0;
      this.dirLight.position.set(7, lightY + 22, this.playerZ - 6);
      this.dirLight.target.position.set(0, lightY, this.playerZ + 4);

      const crowdPos = this.crowdManager.crowdGroup.position;
      this.shieldBubble.visible = this.hasShield && this.state === GameState.RUNNING;
      if (this.shieldBubble.visible) {
        const r = 1.0 + this.crowdManager.getCrowdRadius(this.crowdCount) * 1.1;
        this.shieldBubble.position.set(crowdPos.x, 0.8, crowdPos.z);
        this.shieldBubble.scale.setScalar(r + Math.sin(this.runTimer * 5) * 0.05);
      }

      this._update3DCoins(dt);

      if (this.shakeIntensity > 0) {
        const sx = (Math.random() - 0.5) * this.shakeIntensity;
        const sy = (Math.random() - 0.5) * this.shakeIntensity;
        this.camera.position.x += sx;
        this.camera.position.y += sy;
        this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.2);
      }
    }

    _toScreenPos(worldX, worldY, worldZ) {
      if (!this.camera) return { x: this.width / 2, y: this.height / 2, visible: true };
      const v = new THREE.Vector3(worldX, worldY, worldZ);
      v.project(this.camera);
      const isInFront = v.z >= -1.0 && v.z <= 1.0;
      const x = isInFront ? (v.x * 0.5 + 0.5) * this.width : this.width / 2;
      const y = isInFront ? (-v.y * 0.5 + 0.5) * this.height : this.height * 0.55;
      return { x, y, visible: true };
    }

    _updatePickups(dt, prevZ) {
      if (this.magnetTime > 0) this.magnetTime = Math.max(0, this.magnetTime - dt);
      if (this.feverTime > 0) this.feverTime = Math.max(0, this.feverTime - dt);

      const px = -this.playerX;
      for (const p of this.pickups) {
        if (p.taken) continue;
        const pos = p.mesh.position;
        if (pos.z < prevZ - 3) { p.taken = true; p.mesh.visible = false; continue; }
        if (pos.z > this.playerZ + 60) continue;
        p.mesh.rotation.y += dt * 2.4;
        pos.y = 0.9 + Math.sin(this.runTimer * 4 + pos.z) * 0.12;

        if (this.magnetTime > 0 && p.type === 'candy' && pos.z < this.playerZ + 11) {
          pos.x += (px - pos.x) * Math.min(1, dt * 9);
        }
        const inZ = pos.z >= prevZ - PICKUP_RADIUS && pos.z <= this.playerZ + PICKUP_RADIUS;
        if (inZ && Math.abs(pos.x - px) <= PICKUP_RADIUS) this._takePickup(p);
      }
    }

    _takePickup(p) {
      p.taken = true;
      p.mesh.visible = false;
      const at = this._toScreenPos(p.mesh.position.x, 1.4, p.mesh.position.z);

      if (p.type === 'candy') {
        const fever = this.feverTime > 0;
        this.candyCount++;
        this.candyGold += fever ? 4 : 2;
        sound.playCandy(this.candyCount);
        this.particles.spawnBurst(at.x, at.y, 6, ['#ffd23f', '#ff9ad0', '#ffffff']);
        if (!fever) {
          this.feverGauge++;
          if (this.feverGauge >= FEVER_NEED) {
            this.feverGauge = 0;
            this.feverTime = FEVER_TIME;
            sound.playPowerUp();
            this.particles.spawnConfetti(this.width / 2, this.height * 0.5, 40);
            this.particles.spawnFloatingText(this.width / 2, this.height * 0.34, '🌈 무지개 피버!', '#ffe27a');
          }
        }
        return;
      }

      sound.playPowerUp();
      if (p.type === 'shield') this.hasShield = true;
      else this.magnetTime = MAGNET_TIME;
      this.particles.spawnShapes(at.x, at.y, 8, '♥', ['#ff5f9e', '#ff9ad0']);
      this.particles.spawnFloatingText(this.width / 2, this.height * 0.4, p.type === 'shield' ? '💗 하트 보호막!' : '🧲 별사탕 자석!', '#ffffff');
    }

    _checkGateCollisions() {
      for (const g of this.gates) {
        if (g.passed) continue;

        if (this.playerZ >= g.z - 1.0) {
          g.passed = true;
          g.meshGroup.visible = false;

          const chosen = this.playerX < 0 ? g.left : g.right;
          const prev = this.crowdCount;
          const next = DifficultyManager.evaluateGate(this.crowdCount, chosen.op, chosen.val);
          const diff = next - prev;
          this.crowdCount = next;

          const screenPos = this._toScreenPos(-this.playerX, 2.4, this.playerZ);
          if (diff >= 0) {
            sound.playGatePositive();
            this.shakeIntensity = 0.12;
            this.particles.spawnBurst(screenPos.x, screenPos.y, 25, ['#8fd8ff', '#ffffff', '#ff9ad0']);
            if (diff > 0) {
              this.particles.spawnFloatingText(screenPos.x, screenPos.y - 20, `+${diff}`, '#c9ffd9');
            }
          } else {
            sound.playGateNegative();
            this.shakeIntensity = 0.18;
            this.particles.spawnBurst(screenPos.x, screenPos.y, 20, ['#ff3366', '#ff9900']);
            this.particles.spawnFloatingText(screenPos.x, screenPos.y - 20, `${diff}`, '#ffc2cf');
          }

          if (this.crowdCount <= 0) {
            this._triggerGameOver();
            break;
          }
        }
      }
    }

    _checkObstacleCollisions(prevZ) {
      const crowdRadius = this.crowdManager.getCrowdRadius(this.crowdCount);

      for (const obs of this.obstacles) {
        const d = obs.userData;
        if (d.hit) continue; // 한 장애물에는 한 번만 맞는다
        const reach = d.depth * 0.5 + 0.4;
        if (this.playerZ < obs.position.z - reach || prevZ > obs.position.z + reach) continue;
        if (!Obstacles3D.touches(obs, -this.playerX, crowdRadius)) continue;

        d.hit = true;
        const at = this._toScreenPos(-this.playerX, 2.2, this.playerZ);

        if (this.feverTime > 0 || this.hasShield) {
          const byFever = this.feverTime > 0;
          if (!byFever) this.hasShield = false;
          sound.playPowerUp();
          this.particles.spawnShapes(at.x, at.y, 12, '♥', ['#ff5f9e', '#ff9ad0', '#ffffff']);
          this.particles.spawnFloatingText(at.x, at.y - 25, byFever ? '무적!' : '막았다!', '#ffffff');
          continue;
        }

        this.hits++;
        sound.playObstacleHit();
        this.shakeIntensity = 0.4;
        const loss = Math.min(this.crowdCount, 2 + Math.floor(Math.random() * 3));
        this.crowdCount -= loss;
        this.particles.spawnBurst(at.x, at.y, 20, ['#ff6f91', '#ffffff', '#ffb27a']);
        this.particles.spawnFloatingText(at.x, at.y - 25, `-${loss}`, '#ffc2cf');

        if (this.crowdCount <= 0) {
          this._triggerGameOver();
          return;
        }
      }
    }

    // --- [요구사항 4] 입체 무지개 계단 연속 도약 & 인원 차감 후 정상 진입 ---
    _updateStairPhase(dt) {
      this.stairTimer += dt;
      const stepInterval = 0.55;

      // 중앙 정렬 보간
      this.playerX += (0 - this.playerX) * Math.min(1, dt * 10);

      const stairCount = this.stairs.length;
      if (this.stairIndex <= stairCount) {
        const isFinalSummitHop = this.stairIndex === stairCount;
        const prevZ = this.stairIndex === 0 ? this.trackLength : this.stairs[this.stairIndex - 1].z;
        const prevY = this.stairIndex === 0 ? 0 : this.stairs[this.stairIndex - 1].y;

        const targetZ = isFinalSummitHop ? (this.goalPlatformZ + 1.8) : this.stairs[this.stairIndex].z;
        const targetY = isFinalSummitHop ? this.goalPlatformY : this.stairs[this.stairIndex].y;

        const progress = Math.min(1, this.stairTimer / stepInterval);

        // 계단을 폴짝 뛰어오르는 포물선 점프 궤적!
        const currentZ = prevZ + (targetZ - prevZ) * progress;
        const hop = Math.sin(progress * Math.PI) * 0.95;
        const currentY = (prevY + (targetY - prevY) * progress) + hop;

        this.playerZ = currentZ;
        this.groundY = currentY;

        // 카메라가 뒤에서 뛰어오르는 캐릭터를 함께 비춤
        this.camera.position.set(0, currentY + 5.5, currentZ - 8.5);
        this.cameraTarget.set(0, currentY + 1.5, currentZ + 5.0);
        this.camera.lookAt(this.cameraTarget);

        this.crowdManager.updateCrowd(this.crowdCount, 0, currentZ, this.runTimer * 1.8, 'running', currentY);

        if (this.stairTimer >= stepInterval) {
          this.stairTimer = 0;

          if (isFinalSummitHop) {
            // 7계단 정복 후 정상 골 플랫폼으로 완벽 착지!
            this.playerZ = this.goalPlatformZ + 1.8;
            this.state = GameState.CINEMATIC_CHEST;
            this.cinematicTimer = 0;
            this.cinematicStage = 0;
            return;
          }

          const cost = this.config.stairCostPerStep;
          const targetStair = this.stairs[this.stairIndex];

          if (this.crowdCount > cost) {
            this.crowdCount -= cost;
            targetStair.cleared = true;
            // 무지개 계단 밝게 점등
            targetStair.mat.emissiveIntensity = 0.45;

            sound.playStairStep(1.0 + this.stairIndex * 0.12);
            this.shakeIntensity = 0.15;

            const screenPos = this._toScreenPos(0, targetY + 1.8, targetZ);
            if (screenPos.visible) {
              this.particles.spawnFloatingText(screenPos.x, screenPos.y - 20, `-${cost}`, '#fff3b0');
              this.particles.spawnBurst(screenPos.x, screenPos.y, 14, ['#ffe27a', '#ffffff', '#ff9ad0']);
            }

            // HUD 즉시 갱신 (하단 대형 카운터에 실시간 반영)
            this._emitHud(100);

            this.stairIndex++;
          } else {
            // 인원 부족 -> 현재 계단에서 멈추고 부분 성공
            this.groundY = targetY;
            this.state = GameState.VICTORY;
            this._finalizeRun(false);
            return;
          }
        }
      }
    }

    // --- [요구사항 5, 6] 생존자 전원 보물상자 워킹 & 정면 보고 점프 환호 + 왕관 & 폭죽 피날레 ---
    _updateCinematicChest(dt) {
      this.cinematicTimer += dt;
      const finalY = this.goalPlatformY;
      this.groundY = finalY;

      // 가로 시점(Side-View) 좌표
      const targetCamX = -17.0;
      const targetCamY = finalY + 4.5;
      // 세로 화면은 옆으로 좁으니 군단을 따라가며 비춘다.
      const targetCamZ = this.playerZ + 1.5;
      const targetLookAtZ = this.playerZ + 1.5;

      // 1단계: 카메라가 부드럽게 가로 시점으로 회전 전환 (0.9초)
      if (this.cinematicStage === 0) {
        this.camera.position.x += (targetCamX - this.camera.position.x) * Math.min(1, dt * 5.0);
        this.camera.position.y += (targetCamY - this.camera.position.y) * Math.min(1, dt * 5.0);
        this.camera.position.z += (targetCamZ - this.camera.position.z) * Math.min(1, dt * 5.0);

        this.cameraTarget.set(0, finalY + 1.2, targetLookAtZ);
        this.camera.lookAt(this.cameraTarget);

        // 계단 정상 도착지에서 생존자 전원이 대기
        this.crowdManager.updateCrowd(this.crowdCount, 0, this.playerZ, this.runTimer * 1.2, 'running', finalY);

        if (this.cinematicTimer >= 0.9) {
          this.cinematicStage = 1;
          this.cinematicTimer = 0;
        }
      }

      // 2단계: [요구사항 5] 마지막 층에 도달한 살아남은 사람 수만큼 전원이 보물상자까지 당당하게 행진!
      else if (this.cinematicStage === 1) {
        this.camera.position.set(targetCamX, targetCamY, targetCamZ);
        this.cameraTarget.set(0, finalY + 1.2, targetLookAtZ);
        this.camera.lookAt(this.cameraTarget);

        // 걸어가는 속도
        const walkSpeed = 4.8;
        this.playerZ += walkSpeed * dt;

        // 생존한 티니핑 전원이 보물상자를 향해 아장아장 행진!
        this.crowdManager.updateCrowd(this.crowdCount, 0, this.playerZ, this.runTimer * 2.2, 'running', finalY);

        // 보물상자 바로 앞 도착!
        if (this.playerZ >= this.chestZ - 2.8) {
          this.playerZ = this.chestZ - 2.8;
          this.cinematicStage = 2;
          this.cinematicTimer = 0;

          // 보물상자 개봉 사운드 & 빛
          sound.playVictoryFanfare();
          if (this.chestLight) {
            this.chestLight.intensity = 0.8;
          }
          this._spawn3DCoinsBurst(0, finalY + 1.2, this.chestZ);
          this.shakeIntensity = 0.25;
        }
      }

      // 3단계: [요구사항 6] 상자가 열리고 폭죽이 터지기 전에, 올라간 사람들이 정면을 보고 즐거워하며 점프 환호!
      else if (this.cinematicStage === 2) {
        // 카메라가 정면+측면이 한눈에 보이는 축제 앵글로 부드럽게 이동
        const frontCamX = -13;
        const frontCamY = finalY + 4.4;
        const frontCamZ = this.chestZ + 5.0;

        this.camera.position.x += (frontCamX - this.camera.position.x) * Math.min(1, dt * 4.0);
        this.camera.position.y += (frontCamY - this.camera.position.y) * Math.min(1, dt * 4.0);
        this.camera.position.z += (frontCamZ - this.camera.position.z) * Math.min(1, dt * 4.0);

        this.cameraTarget.set(0, finalY + 1.4, this.chestZ - 1.6);
        this.camera.lookAt(this.cameraTarget);

        // [핵심 요구사항 6 반영] 생존자 전원이 정면(카메라 방향)을 향해 턴!
        this.crowdManager.crowdGroup.rotation.y += (-Math.PI * 0.33 - this.crowdManager.crowdGroup.rotation.y) * Math.min(1, dt * 6.0);

        // 정면을 바라보며 양손을 번쩍 들고 날개를 퍼덕이며 신나게 제자리 점프 환호!
        this.crowdManager.updateCrowd(this.crowdCount, 0, this.playerZ, this.runTimer, 'cheering', finalY);

        // 상자 뚜껑 활짝 열림
        if (this.chestLidPivot && this.chestLidPivot.rotation.x < Math.PI * 0.55) {
          this.chestLidPivot.rotation.x += dt * 4.2;
        }

        // [왕관 연출 & 폭죽 피날레] 상자 속에서 황금 왕관이 떠올라 선두 티니핑 머리로 날아가 씌워짐
        if (this.floatingCrown) {
          if (this.cinematicTimer < 0.8) {
            // 상자에서 수직으로 떠오름
            this.floatingCrown.visible = true;
            this.floatingCrown.position.y += dt * 2.2;
            this.floatingCrown.rotation.y += dt * 4.5;
          } else if (this.cinematicTimer < 1.7) {
            // 선두 티니핑 머리 위치로 비행
            const progress = (this.cinematicTimer - 0.8) / 0.9;
            // 왕관은 상자 그룹의 자식이라 상자 기준 좌표로 움직인다.
            const startPos = new THREE.Vector3(0, 2.5, 0);
            const targetPos = new THREE.Vector3(0, 1.4, this.playerZ - this.chestZ);
            this.floatingCrown.position.lerpVectors(startPos, targetPos, progress);
            this.floatingCrown.position.y += Math.sin(progress * Math.PI) * 0.8;
            this.floatingCrown.rotation.y += dt * 6.0;
          } else {
            // 머리에 왕관 착용 완료 & 대규모 폭죽 + 컨페티 대분출!
            if (this.floatingCrown.visible) {
              this.floatingCrown.visible = false;

              this.crowdManager.setLeadCrown(true);

              // 왕관 착용 마법 차임 사운드
              sound.playCrownSparkle();

              // 하늘을 수놓는 폭죽 & 꽃가루 대분출!
              this.particles.spawnFireworks(this.width * 0.5, this.height * 0.28, 85);
              this.particles.spawnFireworks(this.width * 0.25, this.height * 0.38, 65);
              this.particles.spawnFireworks(this.width * 0.75, this.height * 0.38, 65);
              this.particles.spawnConfetti(this.width * 0.5, this.height * 0.42, 120);
              this.particles.spawnFloatingText(this.width * 0.5, this.height * 0.24, '👑 로열 티니핑 등극! 👑', '#ffe27a');
              this.shakeIntensity = 0.35;
            }
          }
        }

        if (this.cinematicTimer >= 4.2 && !this.pendingResult) {
          this.state = GameState.VICTORY;
          this._finalizeRun(true);
        }
      }
    }

    _spawn3DCoinsBurst(x, y, z) {
      const coinGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12);
      coinGeo.rotateX(Math.PI / 2);
      const coinMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.1,
        roughness: 0.3,
        emissive: 0xffb700,
        emissiveIntensity: 0.25
      });

      for (let i = 0; i < 30; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.set(
          x + (Math.random() - 0.5) * 1.0,
          y + 0.3,
          z + (Math.random() - 0.5) * 0.8
        );
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 2.2;
        coin.userData = {
          vx: Math.cos(angle) * speed,
          vy: 4.8 + Math.random() * 3.2,
          vz: Math.sin(angle) * speed,
          rotSpeedX: (Math.random() - 0.5) * 16,
          rotSpeedY: (Math.random() - 0.5) * 16,
          groundY: y,
          life: 2.5
        };
        this.scene.add(coin);
        this.coins3D.push(coin);
      }
    }

    _update3DCoins(dt) {
      for (let i = this.coins3D.length - 1; i >= 0; i--) {
        const c = this.coins3D[i];
        const d = c.userData;
        c.position.x += d.vx * dt;
        c.position.y += d.vy * dt;
        c.position.z += d.vz * dt;
        d.vy -= 9.8 * dt;

        c.rotation.x += d.rotSpeedX * dt;
        c.rotation.y += d.rotSpeedY * dt;

        if (c.position.y <= d.groundY) {
          c.position.y = d.groundY;
          d.vy = -d.vy * 0.4;
          d.vx *= 0.7;
          d.vz *= 0.7;
        }

        d.life -= dt;
        if (d.life <= 0) {
          this.scene.remove(c);
          this.coins3D.splice(i, 1);
        }
      }
    }

    _finalizeRun(reachedTop) {
      const finalCount = this.crowdCount;
      const reachedSteps = this.stairIndex;
      const maxSteps = this.stairs.length;
      const lastStair = reachedSteps > 0 ? this.stairs[reachedSteps - 1] : null;
      const multiplier = lastStair ? lastStair.multiplier : 1.0;

      const score = Math.floor(finalCount * multiplier);
      const candyGold = this.candyGold;
      const goldEarned = Math.floor(100 + score * 3) + candyGold;
      const gemsEarned = reachedTop ? 5 + Math.floor(finalCount / 10) : Math.max(1, Math.floor(reachedSteps / 2));
      const stars = reachedTop ? 1 + (finalCount >= 5 ? 1 : 0) + (this.hits <= 1 ? 1 : 0) : 0;

      this.pendingResult = {
        delay: 1.0,
        data: {
          success: reachedSteps > 0, reachedTop, finalCount, reachedSteps, maxSteps, multiplier, score,
          goldEarned, gemsEarned, candyGold, candyCount: this.candyCount, hits: this.hits, stars, stage: this.stage
        }
      };
    }

    _triggerGameOver() {
      if (this.state === GameState.GAME_OVER) return; // 보상 중복 지급 방지
      this.state = GameState.GAME_OVER;
      sound.playGateNegative();
      this.crowdManager.updateCrowd(1, -this.playerX, this.playerZ, this.runTimer, 'fallen');

      this.pendingResult = {
        delay: 1.2,
        data: {
          success: false, reachedTop: false, finalCount: 0, reachedSteps: 0, maxSteps: this.stairs.length,
          multiplier: 1.0, score: 0, goldEarned: 10 + this.candyGold, gemsEarned: 0,
          candyGold: this.candyGold, candyCount: this.candyCount, hits: this.hits, stars: 0, stage: this.stage
        }
      };
    }

    render() {
      if (this.state !== GameState.READY) {
        this.renderer.render(this.scene, this.camera);
      }
    }
  }

  // ============================================================
  // 9. UIManager
  // ============================================================
  function escapeHtml(str) {
    return (str || '').replace(/[&<>'"]/g, tag => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
  }

  class UIManager {
    constructor(userDb, preview, onStartGame, onRestartGame, onNextStage) {
      this.userDb = userDb;
      this.preview = preview;
      this.toastTimer = null;
      this.hudCache = {};
      this.onStartGame = onStartGame;
      this.onRestartGame = onRestartGame;
      this.onNextStage = onNextStage;
      this.activeCategory = CustomizationCategory.SKIN_TONE;

      this._cacheDOMElements();
      this._bindEvents();
      this.refreshAll();
    }

    _cacheDOMElements() {
      this.screenLobby = document.getElementById('screen-lobby');
      this.screenGame = document.getElementById('screen-game');
      this.modalResult = document.getElementById('modal-result');
      this.modalPause = document.getElementById('modal-pause');
      this.modalShop = document.getElementById('modal-shop');
      this.modalUserSelect = document.getElementById('modal-user-select');

      this.userNameDisplay = document.getElementById('lobby-user-name');
      this.userAgeDisplay = document.getElementById('lobby-user-age');
      this.userTierBadge = document.getElementById('lobby-tier-badge');
      this.userTierDesc = document.getElementById('lobby-tier-desc');
      this.goldDisplay = document.getElementById('currency-gold');
      this.gemDisplay = document.getElementById('currency-gem');
      this.highScoreDisplay = document.getElementById('lobby-high-score');
      this.currentStageDisplay = document.getElementById('lobby-stage-badge');

      this.hudStage = document.getElementById('hud-stage');
      this.hudCrowdCount = document.getElementById('hud-crowd-count');
      this.hudProgressBar = document.getElementById('hud-progress-fill');
      this.hudGoalTarget = document.getElementById('hud-goal-target');

      this.hudCandy = document.getElementById('hud-candy');
      this.hudFever = document.getElementById('hud-fever-fill');
      this.hudShield = document.getElementById('hud-shield');
      this.hudMagnet = document.getElementById('hud-magnet');
      this.resultStars = document.getElementById('result-stars');
      this.resultCandy = document.getElementById('result-candy');
      this.giftButton = document.getElementById('btn-gift');
      this.starTotal = document.getElementById('lobby-stars');
      this.toastBox = document.getElementById('toast');

      this.resultTitle = document.getElementById('result-title');
      this.resultSubtitle = document.getElementById('result-subtitle');
      this.resultScore = document.getElementById('result-score');
      this.resultStairs = document.getElementById('result-stairs');
      this.resultGold = document.getElementById('result-gold');
      this.resultGems = document.getElementById('result-gems');
      this.btnNextStage = document.getElementById('btn-next-stage');
      this.btnRetry = document.getElementById('btn-retry');
      this.btnLobbyFromGame = document.getElementById('btn-lobby');

      this.shopCategoryTabs = document.getElementById('shop-category-tabs');
      this.shopItemsGrid = document.getElementById('shop-items-grid');
      this.shopGoldDisplay = document.getElementById('shop-gold');
      this.shopGemDisplay = document.getElementById('shop-gem');

      this.inputNewUserName = document.getElementById('input-new-user-name');
      this.inputNewUserAge = document.getElementById('input-new-user-age');
      this.userListContainer = document.getElementById('user-list-container');
    }

    _bindEvents() {
      const soundButtons = document.querySelectorAll('.btn-sound');
      const paintSound = () => soundButtons.forEach(b => {
        b.querySelector('.sound-icon').textContent = sound.enabled ? '🔊' : '🔇';
        b.setAttribute('aria-pressed', String(sound.enabled));
      });
      soundButtons.forEach(b => b.addEventListener('click', () => {
        sound.toggleSound();
        paintSound();
        sound.playClick();
      }));
      paintSound();

      this.giftButton.addEventListener('click', () => {
        const user = this.userDb.getActiveUser();
        const gift = user && this.userDb.claimGift(user.id);
        if (!gift) return;
        sound.playPowerUp();
        this.toast(`🎁 오늘의 선물! 골드 ${gift.gold}, 보석 ${gift.gems}개`);
        this.refreshLobby();
      });

      document.querySelectorAll('.btn-quick-age').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.playClick();
          const user = this.userDb.getActiveUser();
          if (!user) return;
          const targetAge = parseInt(btn.dataset.age, 10);
          this.userDb.updateAge(user.id, targetAge);
          this.refreshAll();
        });
      });

      document.getElementById('btn-play').addEventListener('click', () => {
        sound.playClick();
        const user = this.userDb.getActiveUser();
        if (!user) { this.openUserSelectModal(); return; }
        this.showGameScreen();
        this.onStartGame(user, user.currentStage || 1);
      });

      const btnPause = document.getElementById('btn-pause-game');
      if (btnPause) {
        btnPause.addEventListener('click', () => {
          sound.playClick();
          this.openPauseModal();
        });
      }

      const btnResume = document.getElementById('btn-resume-game');
      if (btnResume) {
        btnResume.addEventListener('click', () => {
          sound.playClick();
          this.closePauseModal();
        });
      }

      const btnPauseRetry = document.getElementById('btn-pause-retry');
      if (btnPauseRetry) {
        btnPauseRetry.addEventListener('click', () => {
          sound.playClick();
          this.closePauseModal();
          this.onRestartGame(this.userDb.getActiveUser());
        });
      }

      const btnPauseLobby = document.getElementById('btn-pause-lobby');
      if (btnPauseLobby) {
        btnPauseLobby.addEventListener('click', () => {
          sound.playClick();
          this.closePauseModal();
          this.showLobbyScreen();
        });
      }

      const isPlaying = () => !this.screenGame.classList.contains('hidden') && this.modalResult.classList.contains('hidden');
      window.addEventListener('keydown', (e) => {
        if ((e.code !== 'Escape' && e.code !== 'KeyP') || e.repeat || !isPlaying()) return;
        if (this.modalPause.classList.contains('hidden')) this.openPauseModal();
        else this.closePauseModal();
      });

      // 다른 탭이나 앱으로 가면 자동으로 멈춘다.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && isPlaying() && this.modalPause.classList.contains('hidden')) this.openPauseModal();
      });

      document.getElementById('btn-change-user').addEventListener('click', () => {
        sound.playClick();
        this.openUserSelectModal();
      });

      document.getElementById('btn-edit-age').addEventListener('click', () => {
        sound.playClick();
        const user = this.userDb.getActiveUser();
        if (!user) return;
        const newAgeStr = prompt(`새로운 연령(만 나이)을 입력해 주세요:\n(현재: ${user.age}세)`, user.age);
        if (newAgeStr !== null) {
          const newAge = parseInt(newAgeStr, 10);
          if (!isNaN(newAge) && newAge >= 3 && newAge <= 100) {
            this.userDb.updateAge(user.id, newAge);
            this.refreshAll();
          } else {
            this.toast('나이는 3세부터 100세까지 넣을 수 있어요.');
          }
        }
      });

      document.getElementById('btn-open-shop').addEventListener('click', () => {
        sound.playClick();
        this.openShopModal();
      });

      document.getElementById('btn-close-shop').addEventListener('click', () => {
        sound.playClick();
        this.modalShop.classList.add('hidden');
        document.getElementById('lobby-preview-slot').appendChild(this.preview.canvas);
        this.refreshLobby();
      });

      this.btnNextStage.addEventListener('click', () => {
        sound.playClick();
        this.modalResult.classList.add('hidden');
        this.onNextStage(this.userDb.getActiveUser());
      });

      this.btnRetry.addEventListener('click', () => {
        sound.playClick();
        this.modalResult.classList.add('hidden');
        this.onRestartGame(this.userDb.getActiveUser());
      });

      this.btnLobbyFromGame.addEventListener('click', () => {
        sound.playClick();
        this.modalResult.classList.add('hidden');
        this.showLobbyScreen();
      });

      document.getElementById('btn-create-user').addEventListener('click', () => {
        sound.playClick();
        try {
          this.userDb.createUser(this.inputNewUserName.value, this.inputNewUserAge.value);
          this.inputNewUserName.value = '';
          this.closeUserSelectModal();
          this.refreshAll();
        } catch (err) {
          this.toast(err.message);
        }
      });

      document.getElementById('btn-close-user-modal').addEventListener('click', () => {
        sound.playClick();
        if (!this.userDb.getActiveUser()) {
          this.toast('프로필을 만들거나 골라 주세요.');
          return;
        }
        this.closeUserSelectModal();
      });
    }

    toast(message) {
      this.toastBox.textContent = message;
      this.toastBox.classList.add('show');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.toastBox.classList.remove('show'), 2200);
    }

    showLobbyScreen() {
      sound.stopBgm();
      if (this.onExitGame) this.onExitGame();
      this.screenLobby.classList.remove('hidden');
      this.screenGame.classList.add('hidden');
      this.modalResult.classList.add('hidden');
      this.refreshAll();
    }

    showGameScreen() {
      this.screenLobby.classList.add('hidden');
      this.toastBox.classList.remove('show');
      this.screenGame.classList.remove('hidden');
      this.modalResult.classList.add('hidden');
      if (this.modalPause) this.modalPause.classList.add('hidden');
      sound.startBgm();
    }

    openPauseModal() {
      if (this.modalPause) this.modalPause.classList.remove('hidden');
      sound.stopBgm();
      if (this.onPauseToggle) this.onPauseToggle(true);
    }

    closePauseModal() {
      if (this.modalPause) this.modalPause.classList.add('hidden');
      sound.startBgm();
      if (this.onPauseToggle) this.onPauseToggle(false);
    }

    refreshAll() { this.refreshLobby(); }

    refreshLobby() {
      const user = this.userDb.getActiveUser();
      if (!user) { this.openUserSelectModal(); return; }

      this.userNameDisplay.textContent = user.name;
      this.userAgeDisplay.textContent = `${user.age}세`;
      this.goldDisplay.textContent = (user.gold || 0).toLocaleString();
      this.gemDisplay.textContent = (user.gems || 0).toLocaleString();
      this.preview.setLook(lookFromUser(user));
      this.giftButton.classList.toggle('hidden', !this.userDb.canClaimGift(user.id));
      this.starTotal.textContent = Object.values(user.stars || {}).reduce((a, b) => a + b, 0).toLocaleString();
      this.highScoreDisplay.textContent = (user.highScore || 0).toLocaleString();
      this.currentStageDisplay.textContent = `스테이지 ${user.currentStage || 1}`;

      const config = DifficultyManager.getConfig(user.age, user.currentStage || 1);
      this.userTierBadge.textContent = config.tierName;
      this.userTierDesc.textContent = config.description;

      if (config.tier === 'toddler') this.userTierBadge.className = 'tier-badge toddler';
      else if (config.tier === 'junior') this.userTierBadge.className = 'tier-badge junior';
      else this.userTierBadge.className = 'tier-badge default';

      document.querySelectorAll('.btn-quick-age').forEach(btn => {
        const btnAge = parseInt(btn.dataset.age, 10);
        btn.classList.toggle('active', DifficultyManager.getAgeTier(btnAge) === config.tier);
      });
    }

    openUserSelectModal() {
      this.modalUserSelect.classList.remove('hidden');
      this._renderUserList();
    }

    closeUserSelectModal() { this.modalUserSelect.classList.add('hidden'); }

    _renderUserList() {
      const users = this.userDb.getAllUsers();
      const activeUser = this.userDb.getActiveUser();
      this.userListContainer.innerHTML = '';

      if (users.length === 0) {
        this.userListContainer.innerHTML = '<p class="empty-tip">아직 프로필이 없어요.</p>';
        return;
      }

      users.forEach(u => {
        const card = document.createElement('div');
        card.className = `user-card ${activeUser && activeUser.id === u.id ? 'active' : ''}`;
        card.innerHTML = `
          <div class="user-card-info">
            <div class="user-card-name">${escapeHtml(u.name)} <span class="user-card-age">${u.age}세</span></div>
            <div class="user-card-sub">스테이지 ${u.currentStage || 1} · 🪙 ${(u.gold || 0).toLocaleString()} · 💎 ${u.gems || 0}</div>
          </div>
          <button class="btn-select-user">${activeUser && activeUser.id === u.id ? '선택됨' : '선택'}</button>
        `;
        card.querySelector('.btn-select-user').addEventListener('click', () => {
          sound.playClick();
          this.userDb.login(u.id);
          this.closeUserSelectModal();
          this.refreshAll();
        });
        this.userListContainer.appendChild(card);
      });
    }

    openShopModal() {
      const user = this.userDb.getActiveUser();
      if (!user) return;
      this.modalShop.classList.remove('hidden');
      document.getElementById('shop-preview-slot').appendChild(this.preview.canvas);
      this.shopGoldDisplay.textContent = (user.gold || 0).toLocaleString();
      this.shopGemDisplay.textContent = (user.gems || 0).toLocaleString();
      this._renderShopCategoryTabs();
      this._renderShopItems();
    }

    _renderShopCategoryTabs() {
      const categories = [
        { id: CustomizationCategory.SKIN_TONE, label: '피부색' },
        { id: CustomizationCategory.HAIR_STYLE, label: '헤어' },
        { id: CustomizationCategory.OUTFIT, label: '의상' },
        { id: CustomizationCategory.ACCESSORY, label: '소품' },
        { id: CustomizationCategory.GENDER, label: '체형/성별' },
        { id: CustomizationCategory.AURA, label: '오라' }
      ];

      this.shopCategoryTabs.innerHTML = '';
      categories.forEach(cat => {
        const tab = document.createElement('button');
        tab.className = `shop-tab ${this.activeCategory === cat.id ? 'active' : ''}`;
        tab.textContent = cat.label;
        tab.addEventListener('click', () => {
          sound.playClick();
          this.activeCategory = cat.id;
          this._renderShopCategoryTabs();
          this._renderShopItems();
        });
        this.shopCategoryTabs.appendChild(tab);
      });
    }

    _renderShopItems() {
      const user = this.userDb.getActiveUser();
      if (!user) return;
      const items = ShopCatalog.filter(it => it.category === this.activeCategory);
      this.shopItemsGrid.innerHTML = '';

      const currentEquippedId = user.customization ? user.customization[this.activeCategory] : null;
      const inventory = user.inventory || [];

      items.forEach(item => {
        const isOwned = inventory.includes(item.id);
        const isEquipped = currentEquippedId === item.id;

        const card = document.createElement('div');
        card.className = `shop-item-card ${isEquipped ? 'equipped' : ''} ${isOwned ? 'owned' : ''}`;

        let previewHtml = '';
        if (item.category === CustomizationCategory.SKIN_TONE && item.color) {
          previewHtml = `<div class="color-chip" style="background-color: ${item.color};"></div>`;
        } else {
          previewHtml = `<div class="item-icon-box">${item.icon || '✨'}</div>`;
        }

        let btnHtml = '';
        if (isEquipped) btnHtml = `<button class="btn-item-action equipped" disabled>장착 중</button>`;
        else if (isOwned) btnHtml = `<button class="btn-item-action equip">장착하기</button>`;
        else {
          const priceIcon = item.priceType === 'gem' ? '💎' : '🪙';
          btnHtml = `<button class="btn-item-action buy">${priceIcon} ${item.price.toLocaleString()}</button>`;
        }

        card.innerHTML = `
          <div class="item-preview">${previewHtml}</div>
          <div class="item-name">${escapeHtml(item.name)}</div>
          <div class="item-desc">${escapeHtml(item.description)}</div>
          <div class="item-action-area">${btnHtml}</div>
        `;

        const btn = card.querySelector('.btn-item-action');
        if (btn && !isEquipped) {
          btn.addEventListener('click', () => {
            sound.playClick();
            try {
              if (isOwned) this.userDb.equipItem(user.id, item.id);
              else {
                this.userDb.purchaseItem(user.id, item.id);
                this.userDb.equipItem(user.id, item.id);
              }
              this.openShopModal();
              this.refreshLobby();
            } catch (e) { this.toast(e.message); }
          });
        }
        this.shopItemsGrid.appendChild(card);
      });
    }

    updateHud(h) {
      // 매 프레임 불리므로 값이 바뀐 것만 화면에 쓴다.
      const set = (key, value, write) => {
        if (this.hudCache[key] === value) return;
        this.hudCache[key] = value;
        write(value);
      };
      set('count', h.count, v => { this.hudCrowdCount.textContent = v.toLocaleString(); });
      set('stage', h.stage, v => { this.hudStage.textContent = `스테이지 ${v} · ${THEMES[(v - 1) % THEMES.length].name}`; });
      set('progress', h.progress, v => { this.hudProgressBar.style.width = `${v}%`; });
      set('goal', h.targetGoal, v => { this.hudGoalTarget.textContent = `목표 ${v}명`; });
      set('candy', h.candy, v => { this.hudCandy.textContent = v; });
      set('gauge', Math.round(h.gauge * 100), v => { this.hudFever.style.width = `${v}%`; });
      set('fever', h.fever, v => { this.screenGame.classList.toggle('fever', v); });
      set('shield', h.shield, v => { this.hudShield.classList.toggle('hidden', !v); });
      set('magnet', h.magnet, v => {
        this.hudMagnet.classList.toggle('hidden', !v);
        this.hudMagnet.textContent = `🧲 ${v}`;
      });
    }

    showResultModal(result) {
      sound.stopBgm();
      const user = this.userDb.getActiveUser();
      if (user) {
        this.userDb.recordRunResult(user.id, {
          score: result.score,
          goldEarned: result.goldEarned,
          gemsEarned: result.gemsEarned,
          stageCleared: result.reachedTop ? result.stage : null,
          stage: result.stage,
          stars: result.stars
        });
        this.refreshLobby();
      }

      if (result.reachedTop) {
        this.resultTitle.textContent = '🎉 스테이지 성공!';
        this.resultTitle.className = 'result-title success';
        this.resultSubtitle.textContent = `보물상자를 열고 왕관을 썼어요! (보너스 ×${result.multiplier.toFixed(1)})`;
        this.btnNextStage.classList.remove('hidden');
      } else if (result.success) {
        this.resultTitle.textContent = '👏 잘했어요!';
        this.resultTitle.className = 'result-title partial';
        this.resultSubtitle.textContent = `계단 ${result.reachedSteps}칸까지 올라갔어요. 친구를 더 모아 볼까요?`;
        this.btnNextStage.classList.add('hidden');
      } else {
        this.resultTitle.textContent = '🌷 다시 해 볼까요?';
        this.resultTitle.className = 'result-title fail';
        this.resultSubtitle.textContent = result.finalCount > 0
          ? '친구가 조금 모자라서 계단을 오르지 못했어요.'
          : '친구가 모두 떠났어요. 숫자가 커지는 문을 골라 보세요!';
        this.btnNextStage.classList.add('hidden');
      }

      this.resultStars.innerHTML = [1, 2, 3].map(n => `<span class="${n <= result.stars ? 'on' : ''}">★</span>`).join('');
      this.resultStars.setAttribute('aria-label', `별 ${result.stars}개`);
      this.resultCandy.textContent = `⭐ 별사탕 ${result.candyCount}개로 골드 +${result.candyGold}`;

      this.resultScore.textContent = result.score.toLocaleString();
      this.resultStairs.textContent = `${result.reachedSteps} / ${result.maxSteps} 칸`;
      this.resultGold.textContent = `+${result.goldEarned.toLocaleString()}`;
      this.resultGems.textContent = `+${result.gemsEarned.toLocaleString()}`;

      this.modalResult.classList.remove('hidden');
    }
  }

  // ============================================================
  // 10. 메인 애플리케이션 부트스트랩
  // ============================================================
  window.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('game-canvas-container');
    const particleCanvas = document.getElementById('particle-canvas');
    const particleCtx = particleCanvas.getContext('2d');
    const userDb = new UserDatabase();
    const preview = new CharacterPreview(document.getElementById('character-preview'));

    let engine = null;
    let uiManager = null;
    let currentPlayingStage = 1;

    function resizeCanvas() {
      const width = container.clientWidth || 400;
      const height = container.clientHeight || 700;
      if (width > 0 && height > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        particleCanvas.width = width * dpr;
        particleCanvas.height = height * dpr;
        particleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (engine) engine.resize(width, height);
      }
    }

    function handleGameEnd(result) {
      uiManager.showResultModal(result);
    }

    function handleHudUpdate(hudData) {
      uiManager.updateHud(hudData);
    }

    function startGame(user, stage) {
      currentPlayingStage = stage || 1;
      resizeCanvas();
      engine.startLevel(user, currentPlayingStage);
      sound.startBgm(); // 결과 창에서 멈춘 음악을 다시 켠다
    }

    function restartGame(user) {
      startGame(user, currentPlayingStage);
    }

    function nextStage(user) {
      currentPlayingStage++;
      startGame(user, currentPlayingStage);
    }

    // 첫 접속이면 기본 프로필을 만든다. (UI보다 먼저 해야 프로필 창이 로비를 덮지 않는다)
    if (!userDb.getActiveUser()) {
      const users = userDb.getAllUsers();
      if (users.length === 0) userDb.createUser('러너_키즈', 7);
      else userDb.login(users[0].id);
    }

    // 3D 엔진 & UI 초기화
    engine = new GameEngine3D(container, handleGameEnd, handleHudUpdate);
    uiManager = new UIManager(userDb, preview, startGame, restartGame, nextStage);
    uiManager.onPauseToggle = (isPaused) => {
      engine.isPaused = isPaused;
      engine.releaseInput();
    };
    uiManager.onExitGame = () => engine.stop();

    // 자동 시험에서 상태를 읽기 위한 통로
    window.TeeniepingRunner = { engine, userDb, DifficultyManager };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    let lastTimestamp = performance.now();
    function loop(now) {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      try {
        engine.update(dt);
        engine.render();
        if (engine.state === GameState.READY) preview.render(dt);

        particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        engine.particles.render(particleCtx);
      } catch (err) {
        console.error('Game loop error:', err);
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  });

})();
