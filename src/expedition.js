'use strict';

(() => {
  const D = LS.data;
  const by = Object.values;
  const MAX_ITEM = 3;
  const STEPS = D.acts[0].steps;
  const regions = [
    ['학교','school'],['골목길','alley'],['병원','hospital'],['숲','forest'],['공장','factory'],['항구','port'],
    ['호텔','hotel'],['성당','church'],['양궁장','archery'],['연못','pond'],['창고','warehouse'],['고급 주택가','uptown']
  ];
  const kinds = {
    fight:['일반 전투','edge','크레딧과 카드 보상'],
    elite:['정예 전투','elite','강력한 적과 장비 보상'],
    shop:['상점','coin','크레딧으로 카드·장비·소비품 구매 또는 카드 제거'],
    rest:['휴식','fire','체력 회복 또는 카드 강화'],
    event:['무작위 이벤트','event','선택에 따라 달라지는 조우'],
    supply:['보급 상자','supply','특수 재료, 장비, 크레딧, 소비품 중 보상 선택'],
    boss:['보스','skull','이 장의 마지막 전투']
  };

  function seedNumber(input) {
    let value = 2166136261;
    for (const char of input) value = Math.imul(value ^ char.codePointAt(0), 16777619);
    return value >>> 0 || 1;
  }
  function random(r) {
    let x = r.rng | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    r.rng = x >>> 0;
    return r.rng / 4294967296;
  }
  function pick(r, list) { return list[Math.floor(random(r) * list.length)]; }
  function shuffle(r, list) {
    const shuffled = list.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random(r) * (i + 1));
      [shuffled[i],shuffled[j]] = [shuffled[j],shuffled[i]];
    }
    return shuffled;
  }
  const roll = (r,min,max) => min + Math.floor(random(r) * (max - min + 1));
  const available = r => r.at ? r.map[r.path.length]?.filter(n=>r.at.links.includes(n.id)) || [] : r.map[0];
  const actInfo = r => (r.campaign===2?D.acts:D.legacyActs)[(r.act||1)-1];
  const time = (step,act=1) => ({day:Math.floor(Math.max(step - 1,0) / 4) + 1 + (act===2?4:0), light:((Math.max(step - 1,0) % 4) < 2) ? '낮' : '밤'});

  function makeMap(r) {
    const act=actInfo(r), steps=act.steps;
    const workshops=new Set([Math.floor(steps*.40),steps-2]);
    const supplyStep=Math.ceil(steps/2);
    const checkpoints=new Set([1,4,steps-3]);
    const riskSide=random(r)<.5?-1:1;
    const areas=shuffle(r,act.areas||regions);
    const fightKind=n=>['fight','elite'].includes(n.kind);
    const pickKind=(step,pos)=>{
      const risk=(pos-.5)*riskSide;
      if(checkpoints.has(step)) return step>4 && risk>.12?'elite':'fight';
      const n=random(r);
      if(step>4 && n<.13+risk*.23) return 'elite';
      if(n<.48+risk*.1) return 'fight';
      if(n<.81) return 'event';
      if(n<.93) return 'rest';
      return 'shop';
    };
    const map = Array.from({length:steps},(_,index)=>{
      const step=index+1;
      const count=step===steps?1:step===steps-1?2:step===1?roll(r,2,3):roll(r,2,5);
      const shift=roll(r,0,areas.length-1);
      const nodes=Array.from({length:count},(_,i)=>{
        const pos=count===1?.5:(i+.5)/count+(random(r)-.5)*.105;
        const kind=step===steps?'boss':step===steps-1?'rest':step===supplyStep?'supply':pickKind(step,pos);
        const [region,art]=kind==='boss'?act.final:areas[(shift+i+Math.floor(step/4))%areas.length];
        return {id:step+'-'+i,step,lane:i,pos,offset:step===steps?0:(random(r)-.5)*.34,kind,region,art,links:[]};
      });
      if(step===5&&!nodes.some(n=>n.kind==='elite')) nodes[riskSide>0?count-1:0].kind='elite';
      if(workshops.has(step)&&!nodes.some(n=>n.kind==='shop')) {
        const choices=nodes.filter(n=>n.kind!=='elite');
        (pick(r,choices)||nodes[0]).kind='shop';
      }
      if(step>1&&step<steps-1&&step!==supplyStep&&!checkpoints.has(step)) {
        if(!nodes.some(fightKind)) (nodes.find(n=>n.kind!=='shop')||nodes[0]).kind='fight';
        if(nodes.every(fightKind)) nodes[riskSide>0?0:count-1].kind='event';
      }
      return nodes;
    });
    map.slice(0,-1).forEach((row,i) => {
      const next = map[i+1];
      for (const node of row) {
        const closest=next.map(n=>[n,Math.abs(n.pos-node.pos)+random(r)*.18]).sort((a,b)=>a[1]-b[1]).map(([n])=>n);
        const selected=closest.slice(0,closest.length>=4&&random(r)<.31?3:2);
        const service=workshops.has(i+2)?closest.find(n=>n.kind==='shop'):null;
        if(service&&!selected.includes(service)) selected[selected.length-1]=service;
        node.links.push(...selected.map(n=>n.id));
      }
      for (const node of next) {
        if (!row.some(n=>n.links.includes(node.id))) {
          const source = [...row].sort((a,b)=>Math.abs(a.pos-node.pos)-Math.abs(b.pos-node.pos))[0];
          source.links.push(node.id);
        }
      }
    });
    return map;
  }

  function addCard(r,id,up=false) {
    const instance = {id,up,key:r.nextCard++};
    r.deck.push(instance);
    return instance;
  }
  const character=r=>D.characters[r?.character||'jackie'];
  const canOwn=(r,item)=>!item.owner||item.owner===(r.character||'jackie');
  const cardPool=r=>by(D.cards).filter(c=>c.owner===(r.character||'jackie') ||
    (!c.owner&&(!r.character||r.character==='jackie'||c.rarity==='curse')));
  function makeRun(input='', test=null, characterId='jackie') {
    const spec=D.characters[characterId];
    const seed = input.trim().slice(0,32) || Math.floor(Math.random()*0xffffff).toString(36).toUpperCase().padStart(5,'0');
    const r = {v:LS.saves.version,campaign:2,character:characterId,seed,rng:seedNumber(seed),screen:'map',hp:spec.hp,maxHp:spec.hp,credits:40,deck:[],nextCard:1,
      items:spec.items.slice(),relics:spec.relic?[spec.relic]:[],materials:{},act:1,completed:[],path:[],at:null,battle:null,scene:null,map:[],test:!!test,combatCount:0,
      encounters:[],eventHistory:[],removals:0,stats:{wins:0,elites:0,cards:0,upgraded:0}};
    (test?.deck || spec.starter).forEach(c=> typeof c === 'string' ? addCard(r,c) : addCard(r,c.id,c.up));
    if (test) {
      r.at = {region:'훈련 구역',art:'factory',kind:D.encounters[test.encounter].kind || 'fight',step:1};
      r.items = test.items || ['med','plate','mine'];
      (test.relics || []).forEach(id=>obtain(r,id));
      LS.combat.start(r,test.encounter);
      return r;
    }
    r.map = makeMap(r);
    return r;
  }
  const healRun = (r,n) => {
    const old = r.hp;
    r.hp = Math.min(r.maxHp,r.hp+n);
    return r.hp-old;
  };
  function runHook(r,event) {
    for (const id of r.relics) {
      for (const [effect,n] of D.relics[id].effects[event] || []) {
        if (effect === 'runHeal') healRun(r,n);
      }
    }
  }
  function obtain(r,id) {
    if (!D.relics[id] || r.relics.includes(id)) return false;
    r.relics.push(id);
    for (const [effect,n] of D.relics[id].effects.obtain || []) {
      if (effect === 'maxHp') {
        r.maxHp += n;
        healRun(r,n);
      }
      if (effect==='curse') addCard(r,'scar');
    }
    return true;
  }
  function addItem(r,id,slot) {
    if (!D.items[id]) return false;
    if (r.items.length < MAX_ITEM) {
      r.items.push(id);
      return true;
    }
    if (!Number.isInteger(slot) || slot < 0 || slot >= MAX_ITEM) return false;
    r.items[slot] = id;
    return true;
  }
  function gear(r,count,min=1) {
    const pool = by(D.relics).filter(v=>!v.source&&canOwn(r,v)&&v.tier>=min&&!r.relics.includes(v.id));
    const result = [];
    while (result.length < count && pool.length) {
      const rollTier = random(r);
      const tier = rollTier < .45 ? 1 : rollTier < .83 ? 2 : 3;
      const chosen = pick(r,pool.filter(v=>v.tier===tier).length ? pool.filter(v=>v.tier===tier) : pool);
      result.push(chosen.id);
      pool.splice(pool.indexOf(chosen),1);
    }
    return result;
  }
  function cardPicks(r,count,elite=false,boss=false) {
    const pool = cardPool(r).filter(c=>!['basic','curse'].includes(c.rarity));
    return Array.from({length:count},()=>{
      const chance = random(r);
      const rarity = (boss||chance < (elite ? .16 : .085)) ? 'epic' : chance < (elite ? .60 : .42) ? 'rare' : 'common';
      const tier = pool.filter(c=>c.rarity===rarity);
      const chosen = pick(r,tier.length ? tier : pool);
      pool.splice(pool.indexOf(chosen),1);
      return chosen.id;
    });
  }
  const anyItem = r => pick(r,Object.keys(D.items));

  function encounter(r,kind) {
    if (kind==='boss') return actInfo(r).boss;
    const band = (r.act===2?r.at.step<5:r.combatCount<3||r.at.step<5) ? 0 : 1;
    const pool = Object.keys(D.encounters).filter(id=>{
      const e = D.encounters[id];
      return (e.act||1)===(r.act||1) && (!e.excludes||e.excludes!==r.character) &&
        (kind==='elite' ? e.kind==='elite' : !e.kind && e.band===band);
    });
    const fresh = pool.filter(id=>!r.encounters.slice(-3).includes(id));
    const local=fresh.filter(id=>D.encounters[id].areas?.includes(r.at.art));
    const chosen=pick(r,local.length&&r.campaign===2?local:fresh.length?fresh:pool);
    r.encounters.push(chosen);
    return chosen;
  }
  function shop(r) {
    return {
      cards:cardPicks(r,5,true).map(id=>({id,price:roll(r,0,10)+{common:44,rare:59,epic:84}[D.cards[id].rarity]})),
      relics:gear(r,2).map(id=>({id,price:D.balance.earlyRelicCost + D.relics[id].tier * 19 + roll(r,0,10)})),
      items:shuffle(r,Object.keys(D.items)).slice(0,2).map(id=>({id,price:roll(r,34,43)})),
      removal:49+r.removals*18,removed:false
    };
  }
  const matAmount=(r,id)=>r.materials?.[id]||0;
  function material(r,id,n=1) {
    if(!D.materials[id] || matAmount(r,id)+n<0) return false;
    r.materials??={};
    r.materials[id]=matAmount(r,id)+n;
    return true;
  }
  function materialRoll(r) {
    return pick(r,r.act===2?['life','meteor','mithril','mithril','force','force','vf','vf']:['life','life','meteor','meteor','mithril','force']);
  }
  function recipes(r) {
    return Object.entries(D.materials).flatMap(([id,m])=>m.uses.filter(([id])=>canOwn(r,D.relics[id])).map(([gear,base])=>{
      const price=base+(r.campaign===2?D.balance.forgePremium:0);
      return {id,gear,price,owned:r.relics.includes(gear),ready:matAmount(r,id)>0&&r.credits>=price&&!r.relics.includes(gear)};
    }));
  }
  function forge(r,id,gearId) {
    const row=recipes(r).find(x=>x.id===id&&x.gear===gearId&&x.ready);
    if(r.screen!=='shop'||!row) return false;
    r.credits-=row.price;
    material(r,id,-1);
    return obtain(r,gearId);
  }
  function chest(r) {
    const offers=[{kind:'material',id:materialRoll(r)},{kind:'credits',n:roll(r,33,59)}];
    const id=gear(r,1,r.act===2?2:1)[0];
    if(id) offers.push({kind:'gear',id});
    if(!id||random(r)<.58) offers.push({kind:'item',id:anyItem(r)});
    return {offers:shuffle(r,offers),opened:false,taken:false};
  }
  function claimChest(r,index) {
    const s=r.scene,o=s?.opened&&s.offers[index];
    if(r.screen!=='supply'||s.taken||!o||typeof o==='string'||o.kind==='item') return false;
    if(o.kind==='material'&&!material(r,o.id)) return false;
    if(o.kind==='gear'&&!obtain(r,o.id)) return false;
    if(o.kind==='credits') r.credits+=o.n;
    s.taken=o;
    return true;
  }

  const events = {
    abandoned:{icon:'supply',title:'버려진 보급 상자',story:'상자의 냉각 장치는 아직 살아 있다. 봉인을 열려면 매점에서 가져온 크레딧 칩이 필요하다.',choices:[
      ['봉인을 해제한다','크레딧 22 소모 · 장비 1개', [['spend',22],['gear',1]]],
      ['바깥 주머니를 뒤진다','크레딧 17 획득', [['credit',17]]]
    ]},
    clinic:{icon:'heart',title:'아글라이아의 빈 진료실',story:'낡은 기계가 아직 작동한다. 모니터에 생체 교정과 상처 처치 두 절차가 남아 있다.',choices:[
      ['생체 교정을 받는다','최대 체력 6 증가 · 현재 체력 7 감소', [['max',6],['hurt',7]]],
      ['상처를 처치한다','체력 15 회복', [['heal',15]]]
    ]},
    survivor:{icon:'heart',title:'다친 실험체',story:'돌무더기 아래 다친 실험체가 손을 든다. 가방에는 무거운 크레딧 주머니가 매달려 있다.',choices:[
      ['갖고 있는 소비품을 건넨다','첫 소비품 1개 소모 · 크레딧 52 획득', [['giveItem',1],['credit',52]]],
      ['직접 부축한다','체력 6 감소 · 카드 1장 강화', [['hurt',6],['upgrade',1]]],
      ['먼저 길을 비켜준다','체력 4 회복', [['heal',4]]]
    ]},
    meteor:{icon:'meteorite',title:'금이 간 운석',story:'낙하 자국에서 따뜻한 바람이 새어 나온다. 주변에는 들개의 발자국이 선명하다.',choices:[
      ['경비선을 뚫는다','특수 전투 · 승리 시 장비 1개와 크레딧 25 추가', [['ambush','quarry']]],
      ['식은 조각을 챙긴다','크레딧 20 획득', [['credit',20]]]
    ]},
    chamber:{icon:'core',title:'격리 실험 장치',story:'교체 슬롯에 카드를 넣으면 장치가 재작동한다. 탈출 버튼에는 수동 작동이라고 적혀 있다.',choices:[
      ['교체 슬롯을 사용한다','크레딧 19 소모 · 카드 1장 제거', [['spend',19],['remove',1]]],
      ['보존 칩을 뽑아낸다','카드 보상 3장 중 1장 선택', [['card',1]]]
    ]},
    pantry:{icon:'supply',title:'문 닫은 식당',story:'냉장고 밑에서 멀쩡한 상자와 따뜻한 도시락을 발견했다.',choices:[
      ['도시락을 먹는다','체력 11 회복', [['heal',11]]],
      ['테이크아웃 상자를 챙긴다','소비품 1개 획득', [['item',1]]]
    ]},
    perimeter:{icon:'resist',title:'금지 구역의 마지막 방송',story:'방송이 종료 시간을 알린다. 철문 너머 바닥에 크레딧 지갑이 보인다.',choices:[
      ['신호 종료 전 뛰어든다','체력 9 감소 · 크레딧 58 획득', [['hurt',9],['credit',58]]],
      ['우회로의 공구를 사용한다','카드 1장 강화', [['upgrade',1]]],
      ['철문을 등지고 떠난다','변화 없이 이동', []]
    ]},
    terminal:{icon:'focus',title:'망가진 전송 단말기',story:'장비와 카드 설계도를 담은 저장 장치가 과열되고 있다. 한쪽만 복구할 수 있다.',choices:[
      ['장비 기록을 복구한다','크레딧 34 소모 · 장비 1개', [['spend',34],['gear',1]]],
      ['카드 설계도를 가져온다','체력 5 감소 · 강화 카드 보상', [['hurt',5],['card',2]]]
    ]}
  };
  Object.assign(events,LS.extraEvents);

  function go(r,id) {
    if (r.screen !== 'map') return false;
    const node = available(r).find(n=>n.id===id);
    if (!node) return false;
    r.path.push(id);
    r.at = node;
    const kind = node.kind;
    if (['fight','elite','boss'].includes(kind)) {
      LS.combat.start(r,encounter(r,kind));
    } else {
      r.screen = kind;
      if (kind === 'shop') r.scene = shop(r);
      if (kind === 'rest') r.scene = {done:false};
      if (kind === 'supply') r.scene = chest(r);
      if (kind === 'event') {
        const keys = Object.keys(events).filter(k=>(events[k].acts||(['clinic','pantry','survivor'].includes(k)?[1,2]:[1])).includes(r.act||1));
        const remaining=keys.filter(id=>!r.eventHistory.includes(id));
        const nearby=remaining.filter(id=>events[id].areas?.includes(node.art));
        const key=pick(r,nearby.length&&random(r)<.56?nearby:remaining.length?remaining:keys);
        r.eventHistory.push(key);
        r.scene = {key,choice:null,result:[],pending:null};
      }
    }
    return true;
  }
  function leave(r) {
    r.battle = null;
    r.scene = null;
    r.screen = 'map';
  }

  function victory(r) {
    const battle = r.battle;
    r.battle = null;
    if (r.test) {
      r.screen = 'testEnd';
      r.scene = {won:true};
      return;
    }
    const elite = battle.kind==='elite';
    r.stats.wins++;
    r.stats.elites += Number(elite);
    r.combatCount++;
    const credits = battle.kind==='boss'?65:roll(r,elite?44:22,elite?57:31)+(battle.bonus?25:0);
    r.credits += credits;
    const before = r.hp;
    healRun(r,r.campaign===2?D.balance.victoryHeal[r.act-1]:6);
    runHook(r,'victory');
    const boss = battle.kind === 'boss';
    const advance=boss&&(r.act||1)===1;
    const mat=battle.material||(elite&&(r.campaign!==2||random(r)<D.balance.eliteMaterial[r.act-1])?materialRoll(r):null);
    if(mat) material(r,mat);
    const bossGear=advance ? by(D.relics).filter(v=>v.source==='boss'&&canOwn(r,v)&&!r.relics.includes(v.id)).map(v=>v.id) : [];
    r.scene = {credits,healed:r.hp-before,boss,advance,cards:boss&&!advance ? [] : cardPicks(r,3,elite,advance),cardDone:boss&&!advance,
      material:mat,bossGear,chosenBoss:false,item:!boss && random(r)<(elite?D.balance.eliteItem:D.balance.normalItem[r.act-1])?anyItem(r):null,
      relic:(elite||battle.bonus||boss&&!advance) ? gear(r,1,boss ? 3 : elite ? 2 : 1)[0] || null : null, name:D.encounters[battle.encounter].name};
    r.screen = 'reward';
  }
  function defeat(r) {
    r.hp = 0;
    r.scene = {won:false,name:D.encounters[r.battle.encounter].name};
    r.battle = null;
    r.screen = r.test ? 'testEnd' : 'end';
  }
  function finishReward(r) {
    if (r.scene.advance) {
      if(!r.scene.cardDone || (r.scene.bossGear.length&&!r.scene.chosenBoss)) return false;
      r.completed.push({act:r.act,path:r.path.slice(),boss:r.scene.name});
      r.act=2;
      healRun(r,Math.ceil((r.maxHp-r.hp)*transitionHeal(r)));
      r.path=[];
      r.at=null;
      r.map=makeMap(r);
      leave(r);
    } else if (r.scene.boss) {
      r.scene = {won:true,name:r.scene.name};
      r.screen = 'end';
    } else leave(r);
    return true;
  }
  const transitionHeal=r=>r.campaign===2?D.balance.transitionHeal:.75;

  function eventAllowed(r,effects) {
    return effects.every(([op,n,b])=>{
      if (op==='spend') return r.credits>=n;
      if (op==='hurt') return r.hp>n;
      if (op==='giveItem') return r.items.length>=n;
      if (op==='upgrade') return r.deck.some(c=>!c.up&&c.id!=='scar');
      if (op==='remove') return r.deck.length>4;
      if (op==='transform') return r.deck.length>0;
      if (op==='trade') return matAmount(r,n)>0;
      if (op==='make') return matAmount(r,n)>0&&canOwn(r,D.relics[b])&&!r.relics.includes(b);
      if (op==='needItem') return r.items.includes(n);
      if (op==='relicTrade') return r.relics.some(id=>!['boss','starter'].includes(D.relics[id].source));
      if (op==='needChar') return r.character===n;
      if (op==='needGear') return r.relics.includes(n);
      if (op==='needCard') return r.deck.some(c=>c.id===n) && (!effects.some(row=>row[0]==='loseCard')||r.deck.length>4);
      if (op==='max' && n<0) return r.maxHp+n>=20;
      return true;
    });
  }
  function chooseEvent(r,index) {
    const scene = r.scene;
    const choice = events[scene.key].choices[index];
    if (!choice || scene.choice !== null || !eventAllowed(r,choice[2])) return false;
    scene.choice = index;
    for (const [op,n,b] of choice[2]) {
      if (op==='spend') r.credits-=n;
      if (op==='credit') r.credits+=n;
      if (op==='hurt') r.hp-=n;
      if (op==='max') {r.maxHp+=n; r.hp=Math.min(r.hp,r.maxHp);}
      if (op==='heal') scene.result.push('체력 '+healRun(r,n)+' 회복');
      if (op==='giveItem') r.items.shift();
      if (op==='needItem') r.items.splice(r.items.indexOf(n),1);
      if (op==='trade') material(r,n,-1);
      if (op==='mat'||op==='matRoll') {
        const id=op==='mat'?n:materialRoll(r);
        if(material(r,id)) scene.result.push(D.materials[id].name+' 획득');
      }
      if (op==='loseCard') {
        r.deck.splice(r.deck.findIndex(c=>c.id===n),1);
        scene.result.push(D.cards[n].name+' 제거');
      }
      if (op==='curse') {addCard(r,'scar'); scene.result.push(D.cards.scar.name+' 획득');}
      if (op==='make') {material(r,n,-1); obtain(r,b); scene.result.push(D.relics[b].name+' 제작');}
      if (op==='relicTrade') {
        const id=r.relics.findIndex(id=>!['boss','starter'].includes(D.relics[id].source));
        scene.result.push(D.relics[r.relics.splice(id,1)[0]].name+' 교환');
      }
      if (op==='gear') {
        const id = gear(r,n)[0];
        if (id) {
          obtain(r,id);
          scene.result.push(D.relics[id].name+' 획득');
        } else {
          r.credits+=45;
          scene.result.push('장비 대신 크레딧 45 획득');
        }
      }
      if (op==='card') scene.pending={type:'card',cards:cardPicks(r,3),up:n===2};
      if (op==='item') scene.pending={type:'item',id:typeof n==='string'?n:anyItem(r)};
      if (['upgrade','remove','transform'].includes(op)) scene.pending={type:op};
      if (op==='ambush') {
        LS.combat.start(r,n,true);
        r.battle.material=b;
        return true;
      }
    }
    return true;
  }

  function transform(r,instance) {
    const pool=cardPool(r).filter(c=>c.id!==instance.id&&!['basic','curse'].includes(c.rarity));
    instance.id=pick(r,pool).id;
    instance.up=false;
    return D.cards[instance.id];
  }

  LS.run = {random,pick,shuffle,roll,makeRun,available,go,time,healRun,runHook,obtain,addCard,addItem,leave,victory,defeat,
    finishReward,transitionHeal,chooseEvent,eventAllowed,kinds,events,actInfo,matAmount,recipes,forge,claimChest,transform,
    character,cardPool,cardPicks,MAX_ITEM,STEPS};
})();

