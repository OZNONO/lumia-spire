'use strict';

(() => {
  const D=LS.data;
  const card=(id,name,type,rarity,cost,art,effects,upgrade,traits=[])=>({id,name,type,rarity,cost,art,effects,upgrade,traits});
  const cards=[
    card('wire','철선 올가미','attack','common',1,'wire',[['hit',4],['give','bleed',2],['give','weak',1]],[['hit',6],['give','bleed',3],['give','weak',1]]),
    card('bloodhook','갈고리 회수','attack','rare',1,'hook',[['hit',6],['feed',4],['give','bleed',2]],[['hit',9],['feed',5],['give','bleed',2]]),
    card('press','차폐 압박','skill','common',1,'shieldwork',[['block',7],['guardCombo',1,5]],[['block',9],['guardCombo',1,6]]),
    card('calibrate','재교정','skill','rare',1,'workbench',[['draw',2],['buff','nextFury',2]],[['draw',3],['buff','nextFury',2]],['retain']),
    card('doser','두 번째 주사','skill','common',0,'injector',[['payHp',2],['fury',2]],[['payHp',1],['fury',2]],['exhaust']),
    card('clench','악력','skill','rare',1,'fist',[['buff','temp',3],['block',4]],[['buff','temp',4],['block',6]]),
    card('salvage','회수 작업','skill','common',1,'salvage',[['burn',1],['block',7]],[['burn',1],['block',10],['draw',1]]),
    card('cleaver','절단 집행','attack','epic',2,'cleaver',[['hit',17],['spendFuryHit',2,8]],[['hit',20],['spendFuryHit',2,12]]),
    card('station','임시 거점','power','rare',1,'shieldwork',[['buff','station',3]],[['buff','station',5]]),
    card('quickstep','연속 진입','attack','common',1,'leap',[['hit',3,2],['turnCombo',2,6]],[['hit',4,2],['turnCombo',2,7]]),
    card('scar','실험 후유증','skill','curse',0,'report',[],[],['unplayable'])
  ];
  Object.assign(D.cards,Object.fromEntries(cards.map(c=>[c.id,c])));
  D.rarities.curse='저주';
  D.traits.unplayable=['사용 불가','전투 중 사용할 수 없습니다. 덱에서 제거하거나 다른 카드로 변환할 수 있습니다.'];
  D.status.station=['엄호 장치','guard','매 턴 시작 시 방어도를 중첩만큼 얻습니다. 전투 종료까지.'];
  D.status.bleed[2]='대상의 다음 턴 시작 시 현재 중첩만큼 방어도를 무시하는 피해를 줍니다. 피해 처리 후 중첩이 1 감소합니다. 즉시 발동 효과는 중첩을 줄이지 않습니다.';
  for(const v of Object.values(D.cards)) for(const list of [v.effects,v.upgrade]) for(const row of list) {
    if (['give','giveAll'].includes(row[0])&&row[1]==='bleed'&&row[2]>=4) row[2]--;
    if (row[0]==='spread') row[1]=row[1]===4?2:4;
    if (row[0]==='buff'&&row[1]==='saw'&&row[2]===3) row[2]=2;
  }
  D.cards.chainsaw.costUp=1;
  D.relics.razor.description='매 턴 처음 출혈을 부여할 때 그 대상에게 출혈 +1.';
  D.relics.razor.effects.bleed=[['extraBleed',1]];
  D.items.mine.description='지정한 적에게 출혈 5.';
  D.items.mine.effects=[['give','bleed',5]];
  for(const [id,name] of Object.entries({med:'구급상자',plate:'방호 캡슐',stew:'컴뱃 에피네프린',cola:'콜라',coffee:'따끈따끈한 토스트',mine:'가시 발판',serum:'성수',cake:'초코 케이크'})) D.items[id].name=name;
  for (const [id,art] of Object.entries({artery:'hook',gorge:'cleaver',stitch:'stitch',parry:'shieldwork',
    scavenge:'salvage',discard:'workbench',rewind:'workbench',flare:'flare',lastblade:'ashblade',ashes:'ashblade',
    secondwind:'injector',rev:'injector',armored:'shieldwork',roar:'fist',wildrush:'cleaver',riposte:'wire'})) D.cards[id].art=art;

  const relic=(id,name,tier,art,description,effects,source)=>({id,name,tier,art,description,effects,source});
  const relics=[
    relic('elfDress','엘프 드레스',3,'tree','전투 시작 시 재생 3. 세 번째 턴에 방어도 5.',{start:[['buff','regen',3]],thirdTurn:[['block',5]]},'forge'),
    relic('moonStone','문스톤',2,'meteorite','한 전투에서 매 세 번째 스킬 카드를 사용한 뒤 방어도 4.',{thirdSkill:[['block',4]]},'forge'),
    relic('mithArmor','미스릴 방패',3,'mithril','전투 시작 시 민첩 2. 첫 턴에 카드 1장을 덜 뽑습니다.',{start:[['buff','dex',2],['openingDraw',-1]]},'forge'),
    relic('astrape','아스트라페',3,'core','아드레날린 폭발 시 이번 턴 임시 힘 2.',{furyBurst:[['buff','temp',2]]},'forge'),
    relic('bloodCrown','핏빛 왕관',3,'blood','매 턴 카드로 처음 체력을 소모하면 카드 1장 드로우.',{pay:[['draw',1]]},'forge'),
    relic('heavyTac','전술-OPS 헬멧',2,'guard','매 턴 세 번째 카드 사용 후 방어도 4.',{thirdCard:[['block',4]]}),
    relic('signal','전술 강화 모듈',2,'focus','매 전투 첫 소멸 시 아드레날린 +2.',{firstExhaust:[['fury',2]]}),
    relic('drive','증폭 모듈',4,'core','매 턴 스태미나 +1. 카드 드로우가 매 턴 1장 감소합니다.',{beforeDraw:[['openingDraw',-1]],turn:[['energy',1]]},'boss'),
    relic('necro','네크로노미콘',4,'blood','매 전투 첫 소멸 시 힘 3. 획득할 때 저주 카드 1장을 받습니다.',{firstExhaust:[['buff','strength',3]],obtain:[['curse',1]]},'boss'),
    relic('sanctuary','성법의',4,'resist','전투 시작 시 저항 2. 전투에서 체력이 처음 절반 이하가 되면 방어도 16.',{start:[['buff','resist',2]],half:[['block',16]]},'boss')
  ];
  Object.assign(D.relics,Object.fromEntries(relics.map(r=>[r.id,r])));
  D.tiers[4]='보스';
  D.materials={
    life:{name:'생명의 나무',art:'tree',uses:[['elfDress',48]]},
    meteor:{name:'운석',art:'meteorite',uses:[['moonStone',37]]},
    mithril:{name:'미스릴',art:'mithril',uses:[['mithArmor',51],['helm',31]]},
    force:{name:'포스 코어',art:'core',uses:[['astrape',60]]},
    vf:{name:'VF 혈액 샘플',art:'blood',uses:[['bloodCrown',59],['shoes',44],['shield',49]]}
  };
  const move=(name,...effects)=>({name,effects});
  const enemy=(name,hp,art,description,pattern,more={})=>({name,hp,art,description,pattern,...more});
  Object.assign(D.enemies,{
    mutboar:enemy('변이 멧돼지',54,'mutboar','방어 태세 다음에 취약을 이용해 큰 피해를 줍니다.',[
      move('외피 강화',['block',13],['resist',1]),move('뜯어 올리기',['strike',11],['vuln',1]),move('지축 울리기',['strike',18])]),
    mutbat:enemy('변이 박쥐',29,'mutbat','음파로 약화와 회피를 얻은 다음 연속 공격합니다.',[
      move('교란음',['weak',1],['dodge',1]),move('흡혈 강하',['strike',5,2],['heal',4]),move('날개 절상',['strike',9],['bleed',2])]),
    sentry:enemy('정찰 로봇',42,'sentry','동료와 함께라면 보급 신호로 모두에게 방어도와 힘을 부여합니다.',[
      move('동기화',['rally',1],['cover',4]),move('추적 사격',['strike',8],['vuln',1]),move('과부하',['strike',7,2])],{ranged:true}),
    turret:enemy('경계 포탑',32,'turret','초반에 조준한 뒤 사격합니다. 사격할 때마다 힘을 얻습니다.',[
      move('조준',['charge',1],['block',6]),move('조준 사격',['strike',8,2],['strength',1]),move('측면 사격',['strike',11],['strength',1])],{ranged:true}),
    mutbear:enemy('변이 곰',75,'mutbear','회복으로 버티며 방어를 풀 때마다 힘이 증가합니다.',[
      move('분노의 앞발',['strike',15],['strength',1]),move('변이 외피',['block',12],['regen',3]),move('삼중 파쇄',['strike',6,3])]),
    katja:enemy('카티야',88,'katja','조준을 마치면 강한 연속 사격을 합니다. 회피 중에는 첫 타격을 무효화합니다.',[
      move('거리 벌리기',['dodge',1],['block',7]),move('연사',['strike',7,3]),move('정밀 사격',['strike',16],['vuln',1])],{ranged:true}),
    yuki:enemy('유키',96,'yuki','가드와 단일 강타를 교대합니다. 플레이어의 턴에 세 번째 공격 카드를 사용하면 방어 태세를 취합니다.',[
      move('옷매무새 정돈',['block',14],['resist',1]),move('빗겨치기',['strike',13],['weak',1]),move('화무십일홍',['strike',21])],{react:6}),
    omega:enemy('오메가',181,'omega','플레이어가 매 턴 세 번째 공격 카드를 사용한 후 방어도 8을 얻습니다. 체력 절반 이하에서 다음 턴부터 검사를 해제하고 새 패턴을 시작합니다.',[
      move('보안 개시',['block',14],['resist',1]),move('광학 조사',['strike',10],['vuln',1]),move('교차 사격',['strike',7,3]),move('보조 포탑 호출',['summon','turret'],['strength',1])],{
      ranged:true,react:8,phase:[
        move('검사 해제',['clean'],['block',9],['strength',2]),move('광역 소각',['strike',22]),
        move('안전 거리 붕괴',['strike',10,2],['weak',1]),move('보안망 재배치',['cover',7],['rally',1],['resist',1])
      ]})
  });
  const e=(name,units,band=0,kind)=>({name,units,band,kind,act:2});
  Object.assign(D.encounters,{
    probe:e('정찰 통제선',[['sentry'],['mutbat',-6]]), burrow:e('변이 징후',[['mutboar']]),
    nests:e('오염된 환기구',[['mutbat'],['turret',-5]]), sentry:e('협동 감시망',[['sentry'],['turret',-5]],1),
    stamps:e('붕괴된 철문',[['mutboar',-6],['sentry',-12]],1), big:e('버려진 격리실',[['mutbear']],1),
    sniper:e('끝없는 조준',[['katja'],['mutbat',-8]],1,'elite'),
    duelY:e('재회한 검객',[['yuki'],['sentry',-17]],1,'elite'),
    containment:e('마지막 봉쇄선',[['mutbear',10],['turret'],['mutbat',-9]],1,'elite'),
    omega:e('오메가',[['omega']],1,'boss')
  });
  D.acts=[
    {name:'루미아섬',steps:16,boss:'wick',goal:'위클라인 제압',final:['병원 격리동','hospital']},
    {name:'아글라이아 봉쇄구역',steps:13,boss:'omega',goal:'오메가 정지',final:['중앙 통제실','control']}
  ];

  LS.extraEvents={
    treecache:{icon:'tree',title:'살아 있는 뿌리',story:'콘크리트가 갈라진 틈 사이에서 잎사귀가 움직인다.',acts:[1],choices:[
      ['뿌리를 뽑는다','체력 5 소모 · 생명의 나무 획득',[['hurt',5],['mat','life']]],
      ['잎을 달여 마신다','체력 15 회복',[['heal',15]]]]},
    crater:{icon:'meteorite',title:'방금 식은 운석',story:'충돌 구덩이 쪽에서 정찰등이 돌아오고 있다.',acts:[1],choices:[
      ['발 빠르게 회수한다','운석 획득 · 실험 후유증 1장',[['mat','meteor'],['curse',1]]],
      ['우회한다','크레딧 23 획득',[['credit',23]]]]},
    refinery:{icon:'mithril',title:'미스릴 보관실',story:'보관함은 아직 잠겨 있다. 열쇠 대신 금속 카드를 읽는 단말기가 달려 있다.',acts:[2],choices:[
      ['칩을 투입한다','크레딧 30 소모 · 미스릴 획득',[['spend',30],['mat','mithril']]],
      ['경보를 울린다','특수 전투 · 승리하면 미스릴 획득',[['ambush','sentry','mithril']]],
      ['정비 도구만 집어 간다','카드 1장 강화',[['upgrade',1]]]]},
    altar:{icon:'core',title:'실험 재배열 장치',story:'장치가 기존 설계도를 읽고 분자 배열을 뒤섞을 준비를 한다.',acts:[1,2],choices:[
      ['설계도 한 장을 넣는다','카드 1장을 무작위 카드로 변환',[['transform',1]]],
      ['포스 코어를 연결한다','포스 코어 소모 · 강화 카드 후보 3장',[['trade','force'],['card',2]]],
      ['안전 패널을 개방한다','체력 8 회복',[['heal',8]]]]},
    wicktrace:{icon:'blood',title:'위클라인의 검체',story:'밀폐 용기 하나가 여전히 붉게 빛난다.',acts:[2],choices:[
      ['표본을 취한다','최대 체력 4 감소 · VF 혈액 샘플 획득',[['max',-4],['mat','vf']]],
      ['희석 용액만 챙긴다','성수 획득',[['item','serum']]]]},
    labdose:{icon:'ampoule',title:'승인되지 않은 약물',story:'용기에는 장기 생존 가능성을 측정한다는 표식만 남아 있다.',acts:[1,2],choices:[
      ['미량을 투약한다','최대 체력 +5 · 체력 7 회복 · 실험 후유증 1장',[['max',5],['heal',7],['curse',1]]],
      ['그대로 밀봉한다','컴뱃 에피네프린 획득',[['item','stew']]]]},
    packden:{icon:'elite',title:'새끼들을 지키는 무리',story:'울음소리 너머에 떨어진 장비 가방이 보인다.',acts:[1],choices:[
      ['가방으로 접근한다','특수 전투 · 승리 시 장비와 추가 크레딧',[['ambush','pack']]],
      ['먹이를 던져 지나간다','첫 소비품 1개 소모 · 강화 카드 후보 3장',[['giveItem',1],['card',2]]],
      ['장애물을 타고 우회한다','체력 5 회복',[['heal',5]]]]},
    broker:{icon:'coin',title:'뒤편 거래소',story:'중개인이 빛을 받으면 열리는 작은 상자를 보여 준다.',acts:[2],choices:[
      ['개봉비를 낸다','크레딧 46 소모 · 포스 코어 획득',[['spend',46],['mat','force']]],
      ['운석으로 거래한다','운석 1개 소모 · 크레딧 65 획득',[['trade','meteor'],['credit',65]]],
      ['공구만 빌린다','크레딧 14 소모 · 카드 1장 변환',[['spend',14],['transform',1]]]]},
    forgeBench:{icon:'mithril',title:'폐쇄된 합금 작업대',story:'전원은 끊겼지만 가압 프레스에는 아직 열이 남아 있다.',acts:[2],choices:[
      ['미스릴을 가압한다','미스릴 1개 소모 · 미스릴 방패 제작',[['make','mithril','mithArmor']]],
      ['보강판을 판다','크레딧 27 획득',[['credit',27]]],
      ['망치를 빌린다','체력 6 소모 · 카드 1장 강화',[['hurt',6],['upgrade',1]]]]},
    parley:{icon:'counter',title:'경계선의 협상',story:'검객이 통로를 지키고 있다. 배낭 밖으로 튀어나온 낡은 장비에 시선이 머문다.',acts:[2],choices:[
      ['첫 장비를 건넨다','첫 장비 1개 교환 · VF 혈액 샘플 획득',[['relicTrade',1],['mat','vf']]],
      ['체력 소모를 감수하고 겨룬다','특수 전투 · 승리 시 포스 코어 획득',[['ambush','duelY','force']]],
      ['서로의 물자를 확인한다','크레딧 16 획득',[['credit',16]]]]},
    medbay:{icon:'heart',title:'봉쇄동 의무실',story:'침상 곁에는 처치 기록과 비어 있는 검체 운반 함이 있다.',acts:[2],choices:[
      ['구급상자를 사용한다','구급상자 1개 소모 · 최대 체력 6 증가 및 체력 20 회복',[['needItem','med'],['max',6],['heal',20]]],
      ['기록을 분석한다','크레딧 18 소모 · 카드 1장 제거',[['spend',18],['remove',1]]],
      ['남은 물품만 챙긴다','구급상자 획득',[['item','med']]]]},
    lantern:{icon:'fire',title:'통로 끝 조명',story:'공기 정화 장치의 불빛이 흔들린다. 연료 투입구 옆에 보관함이 있다.',acts:[1],choices:[
      ['연료비를 낸다','크레딧 23 소모 · 카드 1장 변환',[['spend',23],['transform',1]]],
      ['나무를 태운다','생명의 나무 1개 소모 · 체력 25 회복',[['trade','life'],['heal',25]]],
      ['보관함을 밀어낸다','체력 7 소모 · 장비 1개',[['hurt',7],['gear',1]]]]}
  };
})();

