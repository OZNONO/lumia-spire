'use strict';

const LS = {};

(() => {
  const attack = 'attack', skill = 'skill', power = 'power';
  const basic = 'basic', common = 'common', rare = 'rare', epic = 'epic';
  const card = (id, name, type, rarity, cost, art, effects, upgrade, traits = [], plus = {}) =>
    ({id, name, type, rarity, cost, art, effects, upgrade, traits, ...plus});
  // Upgrades replace the ordered effect list. Each operation is shared with the combat engine.
  const cards = [
    card('cut', '베기', attack, basic, 1, 'edge', [['hit',6]], [['hit',9]]),
    card('brace', '경계 태세', skill, basic, 1, 'guard', [['block',5]], [['block',8]]),
    card('hack', '연참', attack, basic, 1, 'hack', [['hit',4,2],['give','bleed',2]], [['hit',5,2],['give','bleed',3]]),
    card('adrenaline', '아드레날린', skill, basic, 1, 'adrenaline', [['block',4],['draw',1],['fury',1]], [['block',6],['draw',2],['fury',1]]),

    card('serration', '톱니 상처', attack, common, 1, 'saw', [['hit',5],['give','bleed',4]], [['hit',7],['give','bleed',5]]),
    card('artery', '동맥 절개', attack, rare, 1, 'edge', [['hit',3],['burst',1]], [['hit',6],['burst',1]], [], {costUp:0}),
    card('bloodscent', '피 냄새', skill, common, 0, 'blood', [['draw',1],['fury',1]], [['draw',2],['fury',1]], ['exhaust']),
    card('reopen', '상처 벌리기', skill, rare, 1, 'blood', [['spread',4]], [['spread',7]]),
    card('feeding', '갈증 해소', attack, common, 1, 'edge', [['hit',6],['feed',5]], [['hit',8],['feed',8]]),
    card('bloodytrail', '핏자국', attack, common, 1, 'saw', [['bleedHit',5,4]], [['bleedHit',7,6]]),
    card('massacre', '학살', attack, epic, 2, 'saw', [['hitAll',8],['giveAll','bleed',5]], [['hitAll',11],['giveAll','bleed',7]]),
    card('chainsaw', '전기톱 살인마', power, epic, 2, 'saw', [['buff','saw',2]], [['buff','saw',3]]),

    card('flurry', '난도질', attack, common, 1, 'hack', [['hit',3,3]], [['hit',4,3]]),
    card('crosscut', '교차 절단', attack, common, 0, 'hack', [['hit',3]], [['hit',5]]),
    card('overdrive', '과속 회전', skill, rare, 1, 'adrenaline', [['fury',2],['draw',1]], [['fury',3],['draw',1]]),
    card('rev', '공회전', power, rare, 1, 'saw', [['buff','rev',1]], [['buff','rev',1]], [], {traitsUp:['innate']}),
    card('execution', '사형선고', attack, epic, 2, 'saw', [['hit',14],['spendFuryHit',3,12]], [['hit',19],['spendFuryHit',3,16]]),
    card('roar', '포효', skill, common, 1, 'adrenaline', [['buff','strength',2],['giveAll','weak',1]], [['buff','strength',3],['giveAll','weak',1]], ['exhaust']),
    card('hunt', '기회 포착', attack, rare, 1, 'hack', [['hit',7],['combo',2,8]], [['hit',9],['combo',2,11]]),
    card('leap', '습격', attack, common, 1, 'leap', [['hit',8],['give','vuln',1]], [['hit',10],['give','vuln',2]]),

    card('bloodprice', '피의 대가', attack, common, 1, 'blood', [['payHp',3],['hit',13]], [['payHp',2],['hit',16]]),
    card('rabid', '광증', power, epic, 1, 'adrenaline', [['buff','rabid',1]], [['buff','rabid',2]]),
    card('wildrush', '사선 넘기', attack, rare, 2, 'leap', [['lowHit',10,11]], [['lowHit',14,14]]),
    card('heartkick', '심박 가속', skill, common, 0, 'adrenaline', [['payHp',2],['energy',1],['draw',1]], [['payHp',1],['energy',1],['draw',2]], ['exhaust']),
    card('stitch', '임시 봉합', skill, rare, 1, 'blood', [['heal',6],['clean',1]], [['heal',9],['clean',1]], ['exhaust']),
    card('secondwind', '생존 본능', skill, rare, 1, 'adrenaline', [['block',7],['hurtDraw',2]], [['block',10],['hurtDraw',3]]),
    card('gorge', '포식 충동', attack, rare, 1, 'saw', [['hit',9],['leech',0.5]], [['hit',12],['leech',0.6]], ['exhaust']),

    card('parry', '빗겨 흘리기', skill, common, 1, 'guard', [['block',6],['buff','counter',3]], [['block',8],['buff','counter',5]]),
    card('mirror', '반격 자세', power, rare, 1, 'guard', [['buff','spikes',2]], [['buff','spikes',3]]),
    card('riposte', '역습', attack, rare, 1, 'edge', [['blockHit',4]], [['blockHit',8]]),
    card('ripostePrep', '검막', skill, rare, 2, 'guard', [['block',14],['buff','nextFury',2]], [['block',18],['buff','nextFury',3]]),
    card('slide', '회피기동', skill, rare, 1, 'leap', [['buff','dodge',1]], [['buff','dodge',1],['block',3]], ['retain','exhaust']),
    card('crossguard', '맞받아치기', attack, common, 1, 'hack', [['hit',5],['block',5]], [['hit',7],['block',7]]),
    card('barricade', '사각 지대', skill, epic, 2, 'guard', [['block',11],['buff','carry',1]], [['block',15],['buff','carry',1]]),
    card('armored', '외피 보강', power, rare, 1, 'guard', [['buff','dex',1],['buff','resist',1]], [['buff','dex',2],['buff','resist',1]]),

    card('scavenge', '재정비', skill, common, 1, 'supply', [['draw',2],['block',3]], [['draw',3],['block',4]]),
    card('rewind', '전술 재사용', skill, rare, 0, 'supply', [['recover',1]], [['recover',1],['draw',1]], ['exhaust']),
    card('discard', '물자 정리', skill, common, 0, 'supply', [['burn',1],['draw',2]], [['burn',1],['draw',3]]),
    card('ashes', '잔해 활용', power, epic, 1, 'supply', [['buff','ashes',1]], [['buff','ashes',1],['block',6]]),
    card('lastblade', '버려진 칼날', attack, rare, 1, 'edge', [['ashHit',5,2]], [['ashHit',7,3]]),
    card('flare', '신호탄', attack, common, 0, 'supply', [['hitAll',4]], [['hitAll',6]], ['ethereal','exhaust'], {ranged:true})
  ];

  const relic = (id, name, tier, art, description, effects) => ({id, name, tier, art, description, effects});
  const relics = [
    relic('leather', '가죽 갑옷', 1, 'guard', '전투 시작 시 방어도 5.', {start:[['block',5]]}),
    relic('visor', '전술 바이저', 1, 'focus', '전투 시작 시 카드 1장 더 드로우.', {start:[['openingDraw',1]]}),
    relic('sandal', '경량화 부츠', 1, 'leap', '첫 턴 스태미나 +1.', {start:[['openingEnergy',1]]}),
    relic('ring', '클라다 반지', 2, 'heart', '전투 승리 시 체력 3 추가 회복.', {victory:[['runHeal',3]]}),
    relic('sword', '아론다이트', 2, 'edge', '매 턴 첫 공격 카드의 각 타격 피해 +2.', {turn:[['buff','edge',2]]}),
    relic('arms', '오토-암즈', 2, 'hack', '한 전투에서 매 3번째 공격 카드를 사용한 뒤 카드 1장 드로우.', {third:[['draw',1]]}),
    relic('razor', '바브드 블로섬', 2, 'bleed', '매 턴 처음 출혈을 부여할 때 그 대상에게 출혈 +2.', {bleed:[['extraBleed',2]]}),
    relic('omerta', '오메르타', 2, 'blood', '매 턴 카드로 처음 체력을 소모할 때 힘 1.', {pay:[['buff','strength',1]]}),
    relic('shield', '노바 실드', 3, 'guard', '전투 시작 시 방어도 9와 저항 1.', {start:[['block',9],['buff','resist',1]]}),
    relic('rifle', 'NTW-20', 1, 'rifle', '전투에서 첫 공격 카드 사용 후 모든 생존 적에게 고정 피해 3.', {firstAttack:[['trueAll',3]]}),
    relic('helm', '미스릴 투구', 2, 'mithril', '전투 시작 시 민첩 1.', {start:[['buff','dex',1]]}),
    relic('armor', '미스릴 갑옷', 3, 'mithril', '전투 중 체력이 처음 절반 이하가 되면 방어도 12.', {half:[['block',12]]}),
    relic('shoes', '분홍신', 3, 'heart', '매 턴 직접 출혈 피해가 처음 발생할 때 체력 2 회복.', {bleedTick:[['heal',2]]}),
    relic('dragon', '용의 도복', 2, 'saw', '전투 시작 시 힘 1과 아드레날린 1.', {start:[['buff','strength',1],['fury',1]]}),
    relic('tabroot', '탭루트', 3, 'tree', '획득 시 최대 체력 8 증가 및 체력 8 회복.', {obtain:[['maxHp',8]]}),
    relic('force', '포스 코어', 3, 'core', '매 전투 첫 소멸 시 스태미나 +1.', {firstExhaust:[['energy',1]]}),
    relic('meteor', '운석', 1, 'meteorite', '정예·보스 전투 시작 시 힘 2.', {tough:[['buff','strength',2]]}),
    relic('sample', 'VF 혈액 샘플', 3, 'blood', '아드레날린 폭발을 일으키면 카드 1장 드로우.', {furyBurst:[['draw',1]]}),
    relic('tree', '생명의 나무', 2, 'tree', '휴식 시 체력 8 추가 회복.', {rest:[['runHeal',8]]}),
    relic('dagger', '카른웬난', 1, 'edge', '첫 턴 모든 적에게 취약 1.', {start:[['giveAll','vuln',1]]}),
    relic('persona', '페르소나', 2, 'focus', '세 번째 턴에 스태미나 +1, 카드 1장 드로우.', {thirdTurn:[['energy',1],['draw',1]]}),
    relic('rider', '라이더 재킷', 1, 'counter', '매 턴 처음 방어도가 모두 깨지면 공격한 적에게 고정 피해 3.', {break:[['true',3]]}),
    relic('saint', '성기사의 투구', 2, 'guard', '턴 종료 시 손패에 남겨 버리는 카드가 3장 이상이면 방어도 4.', {discard3:[['block',4]]}),
    relic('queen', '퀸 오브 하트', 3, 'heart', '매 턴 처음 파워 카드를 쓰면 스태미나 +1.', {power:[['energy',1]]})
  ];

  const items = [
    ['med', '응급 처치 키트', 'heart', '체력 12 회복.', [['heal',12]]],
    ['plate', '방호 캡슐', 'guard', '방어도 12 획득.', [['block',12]]],
    ['stew', '뜨거운 스튜', 'counter', '이번 턴 힘 3 획득.', [['buff','temp',3]]],
    ['cola', '콜라', 'energy', '스태미나 2 획득.', [['energy',2]]],
    ['coffee', '모카빵', 'supply', '카드 3장 드로우.', [['draw',3]]],
    ['mine', '가시 발판', 'bleed', '지정한 적에게 출혈 7.', [['give','bleed',7]], true],
    ['serum', '정화제', 'resist', '출혈·취약·약화 제거, 저항 1 획득.', [['clean',1],['buff','resist',1]]],
    ['cake', '초코 케이크', 'regen', '재생 4 획득.', [['buff','regen',4]]]
  ].map(([id,name,art,description,effects,target])=>({id,name,art,description,effects,target}));

  const move = (name, ...effects) => ({name, effects});
  const enemy = (name, hp, art, description, pattern, extra = {}) => ({name,hp,art,description,pattern,...extra});
  const enemies = {
    hen:enemy('닭', 16, 'hen', '짧게 쪼아대다가 잠시 물러납니다.', [
      move('쪼아대기',['strike',3,2]), move('경계',['block',5]), move('쪼기',['strike',7])]),
    bat:enemy('박쥐', 19, 'bat', '음파로 공격을 약화하고, 높은 곳에서 급강하합니다.', [
      move('급강하',['strike',6]), move('교란 음파',['weak',1],['dodge',1]), move('흡혈 이빨',['strike',8],['heal',3])]),
    boar:enemy('멧돼지', 38, 'boar', '몸을 웅크린 뒤 크게 들이받습니다.', [
      move('발굽 고르기',['block',8],['charge',1]), move('엄니 돌진',['strike',16]), move('거친 엄니',['strike',8],['bleed',2])]),
    dog:enemy('들개', 24, 'dog', '동료와 함께라면 울음으로 서로를 강화합니다.', [
      move('물어뜯기',['strike',7]), move('무리의 울음',['rally',1]), move('물고 놓기',['strike',4,2])]),
    wolf:enemy('늑대', 40, 'wolf', '고립된 상대를 노려 취약과 출혈을 연달아 남깁니다.', [
      move('추격',['strike',8],['vuln',1]), move('발톱 연격',['strike',5,2],['bleed',2]), move('숨 고르기',['block',7],['strength',2])]),
    bear:enemy('곰', 59, 'bear', '상처를 회복하며 큰 일격을 준비합니다.', [
      move('앞발 휘두르기',['strike',13]), move('겨울잠의 회복',['block',9],['regen',4]), move('내려찍기',['strike',20])]),
    mutant:enemy('변이 늑대', 72, 'mutant', '출혈을 유발하고 싸움이 길어질수록 힘이 오릅니다.', [
      move('변이의 이빨',['strike',5,2],['bleed',3]), move('야성 폭주',['strength',3],['resist',1]), move('쫓아 물기',['strike',8,2])]),
    drone:enemy('공장 경비 드론', 23, 'drone', '보호막을 전개하고 가시 탄을 멀리서 발사합니다.', [
      move('가시 탄',['strike',5],['bleed',1]), move('합금 장갑',['block',9]), move('원격 사격',['strike',7])], {ranged:true}),
    hyunwoo:enemy('현우', 89, 'hyunwoo', '가드에 공격을 낭비하면 반격하고, 자세를 풀 때 크게 돌진합니다.', [
      move('허세와 반격',['block',12],['counter',3]), move('개싸움',['strike',6,2],['weak',1]), move('선빵필승',['strike',19])]),
    wick:enemy('위클라인', 165, 'wick', '체력 절반 이하에서 다음 턴부터 폭주합니다. 폭주 개시 시 출혈·약화·취약을 제거하고 힘 2를 얻습니다.', [
      move('VF 주입',['strike',9],['bleed',3]), move('검체 보호',['block',13],['resist',1]), move('오염된 발톱',['strike',5,3]), move('세포 재생',['heal',8],['strength',1])], {
      phase:[move('실험 한계 해제',['clean'],['strength',2],['summon','drone']), move('변이 주사',['strike',6,3],['bleed',3]),
        move('위험물 누출',['strike',11],['weak',1],['vuln',1]), move('폭주 절개',['strike',23])]
    })
  };

  const encounters = {
    coop:{name:'학교 앞 닭장', units:[['hen'],['hen',-2]], band:0},
    echoes:{name:'밤의 날갯짓', units:[['bat'],['bat',-3]], band:0},
    boar:{name:'성난 엄니', units:[['boar']], band:0},
    stray:{name:'길 잃은 들개', units:[['dog'],['hen',-2]], band:0},
    wolves:{name:'숲 가장자리', units:[['wolf'],['dog',-6]], band:1},
    bear:{name:'곰의 영역', units:[['bear']], band:1},
    pack:{name:'먹잇감을 노리는 무리', units:[['dog'],['dog',-3],['bat',-3]], band:1},
    quarry:{name:'창고의 불청객', units:[['boar',-3],['drone',-3]], band:1},
    mutated:{name:'변이의 징후', units:[['mutant'],['bat',-4]], kind:'elite'},
    beartrap:{name:'통제선 붕괴', units:[['bear',22],['drone']], kind:'elite'},
    duel:{name:'골목의 결투', units:[['hyunwoo']], kind:'elite'},
    wick:{name:'위클라인', units:[['wick']], kind:'boss'}
  };

  const status = {
    strength:['힘','strength','공격의 각 타격 피해에 중첩 수를 더합니다. 전투 종료까지.'],
    temp:['임시 힘','strength','이번 턴 공격의 각 타격 피해에 중첩 수를 더합니다. 적 행동 종료 후 사라집니다.'],
    dex:['민첩','leap','카드와 장비로 얻는 방어도에 중첩 수를 더합니다. 전투 종료까지.'],
    vuln:['취약','vuln','공격 피해를 50% 더 받습니다. 적 행동 구간이 끝날 때 1 감소합니다. 이 구간에 재키가 새로 받은 취약은 다음 구간부터 감소합니다.'],
    weak:['약화','weak','공격 피해가 25% 감소합니다. 자신의 행동 턴이 끝날 때 1 감소합니다.'],
    bleed:['출혈','bleed','행동 직전 중첩만큼 방어도를 무시하는 피해를 받고 2중첩을 잃습니다.'],
    dodge:['회피','leap','공격 한 타격을 무효화하고 1 소모됩니다. 소모될 때까지 지속됩니다.'],
    regen:['재생','regen','자신의 행동 턴 종료 시 중첩만큼 체력 회복 후 1 감소합니다.'],
    resist:['저항','resist','출혈·약화·취약 부여를 한 번 막고 1 소모됩니다.'],
    counter:['반격','counter','다음 적 행동 구간 종료까지, 받는 첫 공격 타격 후 공격자에게 중첩만큼 고정 피해를 주고 사라집니다.'],
    spikes:['가시','counter','공격받을 때마다 공격자에게 중첩만큼 고정 피해를 줍니다. 전투 종료까지.'],
    saw:['톱날 회전','saw','공격 카드가 타격한 대상 각각에게 해당 카드 사용 후 중첩만큼 출혈을 부여합니다. 전투 종료까지.'],
    rev:['공회전','saw','턴 시작 시 아드레날린을 중첩만큼 얻습니다. 전투 종료까지.'],
    rabid:['광증','blood','카드로 체력을 소모할 때마다 힘을 중첩만큼 얻습니다. 전투 종료까지.'],
    ashes:['잔해 활용','exhaust','카드가 소멸할 때마다 방어도를 중첩의 3배만큼 얻습니다. 전투 종료까지.'],
    nextFury:['공격 준비','energy','다음 턴 시작 시 중첩만큼 아드레날린을 얻고 사라집니다.'],
    carry:['엄폐','guard','다음 턴 시작 시 남은 방어도가 유지되고 이 효과가 사라집니다.'],
    edge:['예리함','edge','이번 턴 첫 공격 카드의 각 타격이 중첩만큼 강해집니다.'],
    charge:['돌진 준비','energy','다음 행동에 강력한 공격을 사용합니다.']
  };
  const traits = {
    exhaust:['소멸','전투가 끝날 때까지 소멸 더미에 놓입니다.'],
    ethereal:['휘발성','사용하지 않고 턴을 종료하면 소멸합니다.'],
    retain:['보존','턴이 끝나도 손에 남습니다.'],
    innate:['선천성','첫 손패에 들어옵니다.']
  };

  LS.data = {
    cards:Object.fromEntries(cards.map(c=>[c.id,c])),
    relics:Object.fromEntries(relics.map(r=>[r.id,r])),
    items:Object.fromEntries(items.map(i=>[i.id,i])),
    enemies, encounters, status, traits,
    types:{attack:'공격',skill:'스킬',power:'파워'},
    rarities:{basic:'기본',common:'일반',rare:'희귀',epic:'영웅'},
    tiers:{1:'일반',2:'희귀',3:'전설'},
    starter:['cut','cut','cut','cut','brace','brace','brace','brace','hack','adrenaline']
  };
})();

