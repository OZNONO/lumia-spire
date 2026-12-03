'use strict';

(() => {
  const D=LS.data;
  D.version='v0.4.1';
  const move=(name,...effects)=>({name,effects});

  D.legacyActs=D.acts;
  D.legacyEnemies=structuredClone(D.enemies);
  D.acts=[
    {name:'루미아섬 외곽 구역',steps:16,boss:'omega',goal:'항구 보안망 돌파',final:['항구 출입 통제선','port'],
      areas:[['항구','port'],['창고','warehouse'],['고급 주택가','uptown']]},
    {name:'루미아섬 중심 구역',steps:13,boss:'wick',goal:'위클라인 제압',final:['숲속 임시 실험장','forest'],
      areas:[['숲','forest'],['학교','school'],['번화가','alley']]}
  ];
  D.balance={
    victoryHeal:[4,2], transitionHeal:.50, normalItem:[.28,.21], eliteItem:.45, eliteMaterial:[.60,.75],
    earlyRelicCost:78, forgePremium:12, restHeal:.30,
    // 체력, 공격 기본 피해. 개체 보정은 배율 적용 전에 합산합니다.
    combat:[
      {early:[108,106],fight:[114,111],elite:[117,114],boss:[120,114]},
      {fight:[118,116],elite:[123,119],boss:[126,120]}
    ]
  };
  Object.assign(D.enemies.omega,{
    hp:129,react:6,description:'플레이어가 한 턴에 공격 카드를 3장 사용하면 방어도 6을 얻습니다. 보조 포탑을 부르며 체력 절반 이후에는 사격 패턴이 바뀝니다.',
    pattern:[
      move('출입 통제',['block',8],['strike',7]),move('광학 조사',['strike',11],['vuln',1]),
      move('교차 사격',['strike',6,3]),move('보조 포탑 호출',['summon','omegaRelay'])
    ],
    phase:[
      move('검사 해제',['clean'],['block',9],['strength',1]),move('광역 소각',['strike',18]),
      move('추적 사격',['strike',8,2],['weak',1]),move('보안망 복구',['cover',7],['rally',1])
    ]
  });
  D.enemies.omegaRelay={name:'보조 포탑',hp:18,art:'turret',ranged:true,
    description:'가벼운 견제 사격으로 오메가의 방어망을 보조합니다.',
    pattern:[move('견제 사격',['strike',6]),move('보조 방호',['cover',4])]};
  Object.assign(D.enemies.wick,{
    hp:196,description:'출혈을 남기며 체력을 회복합니다. 체력 절반에 도달하면 오염을 해제하고, 이후 회복과 힘을 반복해 장기전을 압박합니다.',
    pattern:[
      move('검체 보호',['block',12],['strike',11],['bleed',2]),move('VF 주입',['strike',8,2],['bleed',3]),
      move('세포 재생',['heal',12],['regen',2],['strength',1]),move('오염된 발톱',['strike',7,3],['weak',1])
    ],
    phase:[
      move('실험 한계 해제',['clean'],['strength',2],['summon','mutbat']),
      move('변이 주사',['strike',7,3],['bleed',4]),move('검체 흡수',['heal',10],['regen',2],['strength',1]),
      move('노출된 상처',['strike',13],['vuln',1],['weak',1]),move('폭주 절개',['strike',24])
    ]
  });
  D.enemies.hen.pattern[1]=move('날개 경계',['block',5],['strike',3]);
  D.enemies.dog.pattern[1]=move('무리의 울음',['rally',1],['strike',3]);
  D.enemies.bear.pattern[1]=move('되감기는 상처',['block',9],['regen',3],['strength',1]);
  D.enemies.drone.pattern[1]=move('합금 장갑',['block',9],['rally',1]);
  D.enemies.mutboar.pattern[0]=move('외피 강화',['block',10],['resist',1],['bleed',2]);
  D.enemies.mutbear.pattern[1]=move('변이 외피',['block',12],['regen',3],['strength',1]);
  D.enemies.hyunwoo.hp=95;
  D.enemies.hyunwoo.pattern[0]=move('허세와 반격',['block',12],['counter',4],['strike',5]);
  D.enemies.sentry.pattern[0]=move('동기화',['rally',1],['cover',4],['strike',4]);
  D.enemies.yuki.react=7;
  D.encounters.coop.name='빈 주택의 닭장';
  D.encounters.wolves.name='화물 야적장 습격';
  D.encounters.mutated.name='외곽으로 나온 변이체';
  D.encounters.probe.name='번화가 경비망';
  D.encounters.nests.name='학교의 환기구';
  D.encounters.big.name='숲의 변이 굴';
  D.encounters.sniper.excludes='katja';
  for(const [id,areas] of Object.entries({
    coop:['uptown'],stray:['uptown','warehouse'],boar:['port','warehouse'],echoes:['port','warehouse'],
    wolves:['port'],bear:['warehouse','uptown'],pack:['uptown'],quarry:['warehouse'],
    mutated:['port','uptown'],beartrap:['warehouse'],duel:['uptown'],
    probe:['alley'],burrow:['forest'],nests:['school'],sentry:['alley','school'],
    stamps:['school','alley'],big:['forest'],sniper:['alley'],duelY:['school'],containment:['forest']
  })) D.encounters[id].areas=areas;

  const findOp=(card,op)=>[card.effects,card.upgrade].map(rows=>rows.find(row=>row[0]===op)).filter(Boolean);
  for(const row of findOp(D.cards.salvage,'block')) row[1]--;
  for(const row of findOp(D.cards.quickstep,'turnCombo')) row[2]--;
  D.relics.shoes.effects.bleedTick=[['block',2]];
  D.relics.shoes.description='매 턴 처음 적에게 출혈 피해가 발생하면 방어도 2.';

  const event=(icon,title,story,acts,choices,areas)=>({icon,title,story,acts,choices,areas});
  Object.assign(LS.extraEvents,{
    portCrane:event('supply','멈춘 하역 크레인','파도에 밀린 컨테이너가 콘크리트 끝에 위태롭게 걸쳐 있다.',[1],[
      ['로프를 타고 건넌다','체력 8 소모 · 유물 1개',[['hurt',8],['gear',1]]],
      ['분실 화물을 회수한다','크레딧 25 획득',[['credit',25]]],
      ['미스릴로 고리를 보강한다','미스릴 1개 소모 · 희귀 이상 유물 1개',[['trade','mithril'],['gear',2]]]
    ],['port']),
    smugglers:event('coin','밀수 창고','흰 천 아래에는 밀봉한 주사기와 선불 운송장이 있다.',[1],[
      ['주사기를 산다','크레딧 18 소모 · 컴뱃 에피네프린 획득',[['spend',18],['item','stew']]],
      ['운송장을 대신 배달한다','크레딧 38 획득 · 실험 후유증 1장',[['credit',38],['curse',1]]],
      ['기록을 살펴본다','카드 후보 3장',[['card',1]]]
    ],['warehouse']),
    villa:event('fire','온실이 있는 빈집','닫힌 온실의 보온 장치는 아직 작동한다.',[1],[
      ['이불을 펼친다','체력 12 회복',[['heal',12]]],
      ['창문을 뜯어 도구를 꺼낸다','체력 5 소모 · 카드 1장 강화',[['hurt',5],['upgrade',1]]],
      ['온실 식물을 옮겨 심는다','생명의 나무 1개 소모 · 최대 체력 +7',[['trade','life'],['max',7]]]
    ],['uptown']),
    pantryKey:event('heart','손대지 않은 조리대','불이 꺼진 조리대 위로 누군가 통조림을 가지런히 세워 두었다.',[1],[
      ['따뜻할 때 먹는다','체력 10 회복',[['heal',10]]],
      ['도시락을 포장한다','토스트 획득',[['item','coffee']]],
      ['옆집에 남겨 둔다','크레딧 15 획득',[['credit',15]]]
    ],['uptown']),
    crippledUav:event('focus','날개 부러진 보급 드론','프로펠러 아래 작은 장치가 아직 낮은 소리를 낸다.',[1],[
      ['배선을 연결한다','크레딧 24 소모 · 무작위 희귀 재료 획득',[['spend',24],['matRoll',1]]],
      ['부품을 뜯어 판다','크레딧 31 획득',[['credit',31]]],
      ['비상 신호를 재생한다','특수 전투 · 승리 시 유물과 운석 획득',[['ambush','quarry','meteor']]]
    ],['port','warehouse']),
    ropeCache:event('deck','반송되지 않은 장비','잠금장치 아래로 줄이 뻗어 나와 상자의 주인이 그리 멀지 않았음을 알린다.',[1],[
      ['잠금을 풀어 본다','크레딧 28 소모 · 유물 1개',[['spend',28],['gear',1]]],
      ['가방의 무게부터 줄인다','카드 1장 제거',[['remove',1]]],
      ['간단히 테이프로 감는다','체력 5 회복',[['heal',5]]]
    ],['warehouse']),
    dealDock:event('coin','부두의 중개인','중개인은 부담스러운 물건을 대신 처리해 준다고 말한다.',[1],[
      ['소비품을 맡긴다','첫 소비품 1개 소모 · 크레딧 36 획득',[['giveItem',1],['credit',36]]],
      ['가벼운 장비로 바꾼다','일반 유물 교환 · 희귀 이상 유물 1개',[['relicTrade',1],['gear',2]]],
      ['빈손으로 떠난다','변화 없이 이동',[]]
    ],['port']),
    sightline:event('aimmark','감시 초소의 창','초소 창으로 창고와 주택을 잇는 길이 한눈에 보인다.',[1,2],[
      ['사격 각도를 기록한다','카티야 전용 · 강화 카드 후보 3장',[['needChar','katja'],['card',2]]],
      ['바닥의 장비를 손본다','크레딧 21 소모 · 카드 1장 강화',[['spend',21],['upgrade',1]]],
      ['망원경을 넘긴다','크레딧 22 획득',[['credit',22]]]
    ]),
    rootedCore:event('tree','폐쇄된 수목 관측소','센서 위 붉은 이끼 아래에서 초록 빛이 번져 나온다.',[2],[
      ['외피가 닫히기 전에 손을 뻗는다','체력 11 소모 · 생명의 나무 획득',[['hurt',11],['mat','life']]],
      ['교정 장비를 연결한다','포스 코어 1개 소모 · 최대 체력 +8 · 체력 14 회복',[['trade','force'],['max',8],['heal',14]]],
      ['경계를 따른다','크레딧 21 획득',[['credit',21]]]
    ],['forest']),
    schoolLab:event('deck','과학실 보관대','책상 위에 파손된 실린더와 실험용 배선이 놓여 있다.',[2],[
      ['옛 장비를 개조한다','카드 1장 변환',[['transform',1]]],
      ['잉여 배선을 챙긴다','크레딧 33 획득',[['credit',33]]],
      ['실험 기록을 해독한다','실험 후유증 보유 시 최대 체력 +6 및 후유증 1장 제거',[['needCard','scar'],['loseCard','scar'],['max',6]]]
    ],['school']),
    darkMarket:event('coin','셔터 뒤의 약국','반쯤 내려온 셔터 너머로 비상등이 켜져 있다.',[2],[
      ['안쪽 약품을 챙긴다','체력 7 소모 · 성수 획득',[['hurt',7],['item','serum']]],
      ['진료비를 낸다','크레딧 28 소모 · 체력 22 회복',[['spend',28],['heal',22]]],
      ['포장 상자를 내다 판다','크레딧 20 획득',[['credit',20]]]
    ],['alley']),
    lastBallot:event('heart','다친 연락원','쓰러진 실험체가 빈 가판대 아래 숨겨 둔 비상 봉투를 내민다.',[2],[
      ['구급상자를 건넨다','구급상자 1개 소모 · 희귀 이상 유물 1개',[['needItem','med'],['gear',2]]],
      ['안전한 곳까지 옮긴다','체력 8 소모 · 카드 1장 제거',[['hurt',8],['remove',1]]],
      ['봉투만 챙긴다','크레딧 31 획득 · 실험 후유증 1장',[['credit',31],['curse',1]]]
    ],['alley']),
    clawMarks:event('elite','기둥의 발톱 자국','젖은 흙 속에 휘어진 미스릴 조각이 보인다. 발자국은 아직 마르지 않았다.',[2],[
      ['변이체를 쫓는다','특수 전투 · 승리 시 유물과 미스릴 획득',[['ambush','big','mithril']]],
      ['부서진 장갑을 살펴본다','카드 후보 3장',[['card',1]]],
      ['근처의 은신처를 쓴다','체력 7 회복',[['heal',7]]]
    ],['forest']),
    wickTape:event('blood','위클라인의 음성 기록','현장 녹음이 끊기기 직전, 실험 조건을 반복해서 읽는 목소리가 들린다.',[2],[
      ['검체를 압수한다','최대 체력 3 감소 · VF 혈액 샘플 획득',[['max',-3],['mat','vf']]],
      ['기록대로 장비를 조정한다','전술-OPS 헬멧 보유 시 카드 1장 강화',[['needGear','heavyTac'],['upgrade',1]]],
      ['원본 테이프를 판다','크레딧 24 획득',[['credit',24]]]
    ],['school','forest']),
    craterRace:event('meteorite','운석을 둘러싼 대치','변이체가 식은 구덩이를 차지했다. 먼 데서 또 다른 실험체가 다가온다.',[2],[
      ['먼저 구덩이로 내려간다','특수 전투 · 승리 시 유물과 운석 획득',[['ambush','stamps','meteor']]],
      ['권리를 산다','크레딧 39 소모 · 운석 획득',[['spend',39],['mat','meteor']]],
      ['충돌 흔적만 기록한다','카드 1장 강화',[['upgrade',1]]]
    ],['forest']),
    fieldStove:event('fire','끓어오르는 야전 냄비','간이 난로에서 수증기가 난다. 주인은 두고 간 음식값을 적어 놓았다.',[1,2],[
      ['따뜻한 음료를 마신다','크레딧 12 소모 · 체력 11 회복',[['spend',12],['heal',11]]],
      ['활활 타는 불에 카드를 던진다','체력 4 소모 · 카드 1장 제거',[['hurt',4],['remove',1]]],
      ['식재료를 교환한다','첫 소비품 1개 소모 · 최대 체력 +4',[['giveItem',1],['max',4]]]
    ])
  });
})();
