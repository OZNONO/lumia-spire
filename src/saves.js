'use strict';

(() => {
  const D=LS.data,R=LS.run,KEY='lumia-spire.run.v1',version=2,maxBytes=512*1024;
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const list=(x,ok,max=512)=>Array.isArray(x)&&x.length<=max&&x.every(ok);
  const optional=(x,ok)=>x==null||ok(x);
  const known=(x,table)=>typeof x==='string'&&Object.hasOwn(table,x);
  const amount=(x,max=1_000_000)=>Number.isInteger(x)&&x>=0&&x<=max;
  const text=(x,max=200)=>typeof x==='string'&&x.length<=max;
  const bool=x=>typeof x==='boolean';
  const keys=(x,table,max=512)=>list(x,id=>known(id,table),max);
  const instance=x=>obj(x)&&known(x.id,D.cards)&&amount(x.key)&&bool(x.up);
  const cardList=x=>list(x,instance)&&new Set(x.map(c=>c.key)).size===x.length;
  const nodeId=x=>typeof x==='string'&&/^\d{1,2}-\d$/.test(x);
  const regions=new Set('school alley hospital forest factory port hotel church archery pond warehouse uptown research tunnel control'.split(' '));
  const moveOps=new Set('strike block weak bleed vuln resist dodge strength regen charge counter rally cover heal clean summon'.split(' '));
  const counts=(x,table)=>obj(x)&&Object.entries(x).every(([id,n])=>known(id,table)&&amount(n));
  const unit=x=>obj(x)&&amount(x.hp)&&amount(x.max)&&x.max>0&&x.hp<=x.max&&amount(x.block)&&counts(x.s,D.status);
  const intent=x=>obj(x)&&text(x.name)&&list(x.effects,v=>{
    if(!Array.isArray(v)||!moveOps.has(v[0])) return false;
    if(v[0]==='clean') return true;
    if(v[0]==='summon') return known(v[1],D.enemies);
    return amount(v[1],999)&&optional(v[2],n=>amount(n,12));
  },12);
  const enemy=(x,table)=>unit(x)&&known(x.id,table)&&typeof x.uid==='string'&&/^e\d+$/.test(x.uid)&&amount(x.cycle)&&
    optional(x.phase,amount)&&optional(x.intent,v=>intent(v)&&v.effects.every(([op,id])=>op!=='summon'||known(id,table)));
  const loot=x=>known(x,D.relics)||obj(x)&&(
    x.kind==='gear'&&known(x.id,D.relics)||x.kind==='item'&&known(x.id,D.items)||
    x.kind==='material'&&known(x.id,D.materials)||x.kind==='credits'&&amount(x.n));
  const stock=(x,table)=>list(x,o=>obj(o)&&known(o.id,table)&&amount(o.price)&&optional(o.sold,bool),20);
  const pending=x=>obj(x)&&(['upgrade','remove','transform'].includes(x.type)||
    x.type==='item'&&known(x.id,D.items)||x.type==='card'&&keys(x.cards,D.cards,8)&&optional(x.up,bool));

  function validateMap(r) {
    const rows=r.map;
    if(!Array.isArray(rows)||rows.length!==R.actInfo(r).steps||!list(r.path,nodeId,rows.length)) return false;
    for(const [i,row] of rows.entries()) {
      if(!Array.isArray(row)||!row.length||row.length>5) return false;
      if(!row.every(n=>obj(n)&&nodeId(n.id)&&n.step===i+1&&n.id===n.step+'-'+n.lane&&amount(n.lane,4)&&
        known(n.kind,R.kinds)&&text(n.region,80)&&regions.has(n.art)&&list(n.links,nodeId,5)&&
        optional(n.pos,p=>Number.isFinite(p)&&p>=0&&p<=1)&&optional(n.offset,p=>Number.isFinite(p)&&Math.abs(p)<=.5))) return false;
      if(new Set(row.map(n=>n.id)).size!==row.length) return false;
    }
    for(const [i,row] of rows.entries()) for(const n of row) {
      if(i===rows.length-1) {
        if(n.links.length||n.kind!=='boss') return false;
      } else if(!n.links.length||!n.links.every(id=>rows[i+1].some(next=>next.id===id))) return false;
    }
    let previous=null;
    for(const [i,id] of r.path.entries()) {
      const current=rows[i].find(n=>n.id===id);
      if(!current||previous&&!previous.links.includes(id)) return false;
      previous=current;
    }
    if(previous?.id!==r.at?.id) return false;
    r.at=previous;
    return true;
  }

  function validateBattle(r) {
    const b=r.battle;
    const enemies=r.campaign===1?D.legacyEnemies:D.enemies;
    if(!obj(b)||!known(b.encounter,D.encounters)||!['fight','elite','boss'].includes(b.kind)||!unit(b.p)||
      b.p.uid!=='p'||b.p.max!==r.maxHp||b.p.hp!==r.hp||!list(b.units,e=>enemy(e,enemies),128)||!b.units.some(e=>e.hp>0)||
      !amount(b.turn)||b.turn<1||!amount(b.energy)||!amount(b.fury,4)||!amount(b.nextUnit)||
      !obj(b.flags)||!list(b.log,s=>text(s,300),80)) return false;
    const piles=['deck','hand','discard','exhaust','powers'];
    if(!piles.every(id=>cardList(b[id]))||b.hand.length>10) return false;
    const live=piles.flatMap(id=>b[id]);
    if(new Set(live.map(c=>c.key)).size!==live.length||live.some(c=>c.key>=r.nextCard)) return false;
    for(const k of ['attacks','attacksTurn','cardsTurn','skills','tossedTurn']) {
      b[k]??=0;
      if(!amount(b[k])) return false;
    }
    if(!Number.isInteger(b.openingDraw)||Math.abs(b.openingDraw)>50) return false;
    for(const p of [b.healthPct,b.strikePct]) if(p!==undefined&&(!amount(p,200)||p<100)) return false;
    b.legacy=r.campaign===1;
    b.p.id=r.character;
    for(const enemy of b.units) enemy.phase??=null;
    return true;
  }

  function validateScene(r) {
    const s=r.scene;
    if(r.screen==='map') return s===null&&r.battle===null;
    if(!r.at) return false;
    if(r.screen==='combat') return s===null&&validateBattle(r);
    if(!obj(s)||r.battle!==null) return false;
    switch(r.screen) {
      case 'rest': return bool(s.done)&&optional(s.message,text);
      case 'shop': return stock(s.cards,D.cards)&&stock(s.relics,D.relics)&&stock(s.items,D.items)&&
        amount(s.removal)&&bool(s.removed);
      case 'supply': return list(s.offers,loot,12)&&optional(s.opened,bool)&&optional(s.taken,x=>x===false||loot(x));
      case 'event': return known(s.key,R.events)&&list(s.result,v=>text(v),30)&&
        (s.choice===null||amount(s.choice,R.events[s.key].choices.length-1))&&optional(s.pending,pending);
      case 'reward': return amount(s.credits)&&amount(s.healed)&&bool(s.boss)&&bool(s.cardDone)&&
        keys(s.cards,D.cards,12)&&optional(s.name,text)&&optional(s.material,id=>known(id,D.materials))&&
        optional(s.item,id=>known(id,D.items))&&optional(s.relic,id=>known(id,D.relics))&&
        optional(s.bossGear,ids=>keys(ids,D.relics,12))&&optional(s.chosenBoss,x=>x===false||known(x,D.relics))&&
        (!s.advance||r.act===1&&s.boss&&r.at.kind==='boss'&&keys(s.bossGear,D.relics,12));
      case 'end': return bool(s.won)&&optional(s.name,text);
      default: return false;
    }
  }

  function decode(raw) {
    if(typeof raw!=='string'||raw.length>maxBytes) throw new Error('저장 파일이 비어 있거나 너무 큽니다.');
    let r;
    try { r=JSON.parse(raw); } catch { throw new Error('읽을 수 있는 JSON 파일을 선택하세요.'); }
    if(!obj(r)||![1,version].includes(r.v)) throw new Error('지원하는 루미아 스파이어 저장 형식은 v1과 v2입니다.');
    const invalid=()=>{throw new Error('저장 파일의 회차, 지도 또는 전투 데이터가 올바르지 않습니다.');};
    if(r.test||!text(r.seed,32)||!amount(r.rng,0xffffffff)||!r.rng||!amount(r.hp)||!amount(r.maxHp,9999)||
      !r.maxHp||r.hp>r.maxHp||!amount(r.credits)||!amount(r.nextCard)||!cardList(r.deck)||r.deck.length<4||
      r.deck.some(c=>c.key>=r.nextCard)||!keys(r.items,D.items,R.MAX_ITEM)||!keys(r.relics,D.relics,64)||
      new Set(r.relics).size!==r.relics.length||!keys(r.encounters,D.encounters)||!keys(r.eventHistory,R.events)||
      !obj(r.stats)||!['wins','elites','cards','upgraded'].every(id=>amount(r.stats[id]))) invalid();
    const oldSingleAct=r.v===1&&r.act===undefined;
    r.campaign??=1;
    r.character??='jackie';
    r.act??=1;
    r.materials??={};
    r.completed??=[];
    if(![1,2].includes(r.campaign)||![1,2].includes(r.act)||!known(r.character,D.characters)||
      !counts(r.materials,D.materials)||!amount(r.removals)||!amount(r.combatCount)||
      !list(r.completed,a=>obj(a)&&[1,2].includes(a.act)&&list(a.path,nodeId,16),2)||!validateMap(r)) invalid();
    if(oldSingleAct&&r.screen==='end'&&r.scene?.won===true&&r.path.length===R.STEPS) {
      r.screen='reward';
      r.scene={name:D.encounters.wick.name,boss:true,credits:0,healed:0};
    }
    if(r.v===1&&r.screen==='reward'&&r.scene?.boss===true&&r.act===1&&r.scene.advance===undefined) {
      Object.assign(r.scene,{advance:true,cardDone:false,cards:R.cardPicks(r,3,true,true),chosenBoss:false,
        bossGear:Object.values(D.relics).filter(v=>v.source==='boss'&&!r.relics.includes(v.id)).map(v=>v.id)});
    }
    if(!validateScene(r)) invalid();
    r.v=version;
    return r;
  }
  const encode=r=>JSON.stringify(r,null,2);
  function save(r) {
    if(!r||r.test) return true;
    try { localStorage.setItem(KEY,JSON.stringify(r)); return true; }
    catch { return false; }
  }
  function load() {
    try { return decode(localStorage.getItem(KEY)); }
    catch { return null; }
  }
  function exists() {
    try { return localStorage.getItem(KEY)!==null; }
    catch { return false; }
  }
  Object.assign(R,{save,load});
  LS.saves={version,maxBytes,decode,encode,exists};
})();
