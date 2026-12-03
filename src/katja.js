'use strict';

(() => {
  const D=LS.data;
  D.characters={
    jackie:{name:'재키',hp:76,art:'jackie',glyph:'bleed',starter:D.starter,items:['med'],
      description:'출혈을 쌓고 연속 공격으로 아드레날린을 끌어올립니다. 체력을 걸고 강한 일격을 노릴 수 있습니다.'},
    katja:{name:'카티야',hp:73,art:'katja',glyph:'aimmark',
      description:'저비용 연사, 조준을 소비하는 관통 사격, 손패를 버리며 탄환을 바꾸는 순환에 특화되어 있습니다.',
      passive:'잿빛 사신 · 전투 시작 시 조준 1. 매 턴 첫 재장전 후 다음 타격의 피해 +2.',
      starter:['kShot','kShot','kShot','kShot','kCover','kCover','kCover','kCover','kAim','kBack'],items:['cola'],relic:'greyReaper'}
  };
  Object.assign(D.status,{
    aim:['조준','aimmark','최대 6. 정밀 사격 카드가 조준을 소비해 추가 피해를 줍니다. 턴이 끝나도 유지합니다.'],
    chamber:['장전탄','ammo','다음 타격의 피해에 수치를 더한 뒤 사라집니다. 턴이 끝나도 유지합니다.'],
    magazine:['탄창 회수','discard','매 턴 처음 선택해서 카드를 버릴 때 중첩만큼 카드를 뽑습니다.'],
    sentryPost:['감시 위치','aimmark','매 턴 시작 시 조준을 중첩만큼 얻습니다.'],
    crossfire:['교차 사선','ammo','매 턴 세 번째 공격 후 힘을 중첩만큼 얻습니다.']
  });
  const h=(n,t=undefined)=>t?['hit',n,t]:['hit',n];
  const a=n=>['buff','aim',n], b=n=>['block',n], d=n=>['draw',n], e=n=>['energy',n];
  const g=(id,n)=>['buff',id,n], reload=n=>['reload',n], toss=()=>['toss',1];
  const aimShot=(cost,damage,pierce=false)=>[pierce?'focusPierce':'focusHit',cost,damage];
  const cards=[];
  function add(id,name,type,rarity,cost,art,effects,upgrade,more={}) {
    cards.push({id,name,type,rarity,cost,art,effects,upgrade,owner:'katja',ranged:type==='attack',traits:[],...more});
  }
  add('kShot','기본 사격','attack','basic',1,'k-rifle',[h(7)],[h(10)]);
  add('kCover','엄폐','skill','basic',1,'k-armor',[b(6)],[b(9)]);
  add('kAim','조준 사격','attack','basic',1,'k-scope',[h(5),aimShot(2,9,true),reload(1)],[h(7),aimShot(2,12,true),reload(1)]);
  add('kBack','접근 금지','skill','basic',1,'k-step',[b(8),reload(1)],[b(11),reload(2)]);

  add('kSnap','속사','attack','common',0,'k-rifle',[h(4)],[h(6)]);
  add('kDouble','두 발 속사','attack','common',1,'k-shells',[h(5,2)],[h(6,2)]);
  add('kProbe','목표물 포착','skill','common',1,'k-lens',[a(2),d(1)],[a(3),d(1)]);
  add('kSwap','탄창 교환','skill','common',0,'k-loader',[toss(),reload(1),d(1)],[toss(),reload(2),d(1)]);
  add('kStrafe','측면 이동','skill','common',1,'k-step',[b(6),g('dodge',1)],[b(9),g('dodge',1)]);
  add('kWatch','감시 사격','attack','common',1,'k-corridor',[h(6),a(1)],[h(8),a(2)]);
  add('kCheck','탄약 확인','skill','common',0,'k-ammo',[a(1),d(1)],[a(2),d(1)],{traits:['exhaust']});
  add('kFeint','허점 유도','attack','common',1,'k-perch',[h(5),['give','weak',1],['give','vuln',1]],[h(8),['give','weak',1],['give','vuln',1]]);
  add('kPlink','도탄','attack','common',1,'k-lines',[['hitAll',5]],[['hitAll',8]]);
  add('kCrawl','포복 엄폐','skill','common',1,'k-armor',[b(6),['guardCombo',2,4]],[b(8),['guardCombo',2,5]]);
  add('kChamber','약실 확인','skill','common',1,'k-loader',[reload(2),b(6)],[reload(3),b(8)]);
  add('kDrill','기동 사격','attack','common',1,'k-rifle',[h(6),['combo',1,4]],[h(8),['combo',1,6]]);
  add('kDecoy','미끼 탄창','skill','common',1,'k-shells',[b(8)],[b(11)],
    {onDiscard:[b(4)],onDiscardUp:[b(6)]});
  add('kNotes','탄도 메모','skill','common',0,'k-radio',[d(1)],[d(1),a(1)],
    {traits:['exhaust'],onDiscard:[a(1)],onDiscardUp:[a(2)]});
  add('kBrake','제동 사격','attack','common',1,'k-perch',[h(5),b(4)],[h(7),b(6)]);
  add('kLay','고정 자세','skill','common',1,'k-lens',[b(7),a(1)],[b(9),a(2)]);

  add('kFollow','후속 사격','attack','rare',0,'k-rifle',[h(3),['combo',2,7]],[h(4),['combo',2,10]]);
  add('kImpact','철갑탄','attack','rare',2,'k-ammo',[h(10),aimShot(2,15,true)],[h(13),aimShot(2,19,true)]);
  add('kLow','낮은 사선','attack','rare',1,'k-corridor',[h(5),['discardHit',7]],[h(7),['discardHit',9]]);
  add('kPro','정밀 조정','skill','rare',1,'k-scope',[a(3),g('edge',2)],[a(4),g('edge',3)],{traits:['retain']});
  add('kDoubleMag','이중 탄창','skill','rare',1,'k-loader',[toss(),d(3),reload(1)],[toss(),d(4),reload(1)]);
  add('kGather','버린 탄 회수','skill','rare',1,'k-shells',[['recover',1],b(5)],[['recover',1],b(7),a(1)]);
  add('kDry','불발탄','skill','rare',1,'k-ammo',[g('dodge',1),d(1)],[g('dodge',1),d(2)],
    {onDiscard:[e(1)],onDiscardUp:[e(1),a(1)]});
  add('kRepulse','즉각 대응','skill','rare',1,'k-armor',[b(6),g('counter',5)],[b(8),g('counter',7)]);
  add('kCam','정찰 장치','power','rare',1,'k-lens',[g('sentryPost',1)],[g('sentryPost',2)]);
  add('kCycle','탄창 회수','power','rare',1,'k-loader',[g('magazine',1)],[g('magazine',2)]);
  add('kScreen','연막 뒤로','skill','rare',0,'k-step',[g('dodge',1),toss()],[g('dodge',1),toss(),b(4)],{traits:['exhaust']});
  add('kSplice','사선 교차','attack','rare',2,'k-lines',[h(4,3),['combo',2,5]],[h(5,3),['combo',2,7]]);
  add('kPin','무력화 사격','attack','rare',1,'k-corridor',[h(6),aimShot(1,5),['give','weak',2]],[h(8),aimShot(1,7),['give','weak',2]]);
  add('kAnchor','등 뒤의 벽','skill','rare',2,'k-perch',[b(15),g('carry',1)],[b(19),g('carry',1)]);

  add('kMark','정밀 조준','attack','epic',2,'k-lines',[['hitAll',8],aimShot(3,17,true)],[['hitAll',11],aimShot(3,21,true)]);
  add('kNight','야간 저격','attack','epic',2,'k-corridor',[h(11),aimShot(4,29,true)],[h(15),aimShot(4,36,true)],{traits:['retain']});
  add('kRake','제압 연사','attack','epic',2,'k-shells',[h(3,5)],[h(4,5)]);
  add('kFire','교차 사선','power','epic',1,'k-lines',[g('crossfire',1)],[g('crossfire',2)]);
  add('kOver','완전 엄폐','skill','epic',2,'k-armor',[b(14),g('dodge',2)],[b(18),g('dodge',2)],{traits:['exhaust']});
  add('kSignal','사격 개시 신호','skill','epic',0,'k-radio',[a(2),e(1),d(2)],[a(3),e(1),d(3)],{traits:['exhaust','innate']});
  add('kScope','장거리 관측','skill','epic',1,'k-scope',[a(5),g('edge',3)],[a(6),g('edge',4),b(4)]);
  add('kClose','막다른 길','attack','epic',1,'k-perch',[h(8),['discardHit',9],g('dodge',1)],[h(11),['discardHit',12],g('dodge',1)]);
  add('kReload','긴급 재장전','skill','epic',1,'k-loader',[toss(),reload(3),e(1),d(2)],[toss(),reload(4),e(1),d(3)],{traits:['exhaust']});
  add('kTerminal','마지막 탄환','attack','epic',1,'k-ammo',[h(12),aimShot(2,9,true)],[h(16),aimShot(2,12,true)],
    {traits:['exhaust'],onDiscard:[g('chamber',4)],onDiscardUp:[g('chamber',6)]});

  Object.assign(D.cards,Object.fromEntries(cards.map(c=>[c.id,c])));
  const relic=(id,name,tier,art,description,effects,source)=>({id,name,tier,art,description,effects,source,owner:'katja'});
  Object.assign(D.relics,{
    greyReaper:relic('greyReaper','잿빛 사신',1,'ammo',D.characters.katja.passive,
      {start:[a(1)],reload:[g('chamber',2)]},'starter'),
    scopeGlass:relic('scopeGlass','정찰용 스코프',2,'aimmark','전투 시작 시 조준 2. 세 번째 턴에 한 장 드로우.',
      {start:[a(2)],thirdTurn:[d(1)]}),
    quickMag:relic('quickMag','속사 탄창',2,'discard','매 전투 첫 선택 버리기 후 이번 턴 임시 힘 2.',
      {firstToss:[g('temp',2)]}),
    recoilPad:relic('recoilPad','반동 흡수 패드',3,'guard','한 전투에서 세 번째 공격마다 방어도 4.',
      {third:[b(4)]})
  });
  D.relics.drive.description='매 턴 스태미나 +1. 카드 드로우가 매 턴 1장 감소합니다.';
  for(const id of ['dragon','sample','omerta','signal','astrape','shoes','razor','bloodCrown']) {
    const item=D.relics[id];
    if(item) item.owner='jackie';
  }
})();
