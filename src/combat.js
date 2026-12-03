'use strict';

(() => {
  const D = LS.data, R = LS.run;
  const CAP = 10;
  const FURY = 5;
  const pStatus = ['bleed','weak','vuln'];
  const active = c => c.units.filter(u=>u.hp>0);
  const get = (u,s) => u.s[s] || 0;
  const unit = (uid,hp) => ({uid,hp,max:hp,block:0,s:{}});
  const card = item => {
    const base = D.cards[item.id];
    return item.up ? {...base,name:base.name+'+',cost:base.costUp ?? base.cost,
      effects:base.upgrade,traits:base.traitsUp ?? base.traits} : base;
  };

  function emit(ctx,type,fields={}) {
    ctx.fx.push({type,opIndex:ctx.opIndex,source:ctx.source,...fields});
  }
  function note(ctx, message) {
    const log = ctx.c.log;
    log.push(message);
    if (log.length>80) log.shift();
  }
  const name = u => u.uid==='p' ? D.characters[u.id||'jackie'].name : D.enemies[u.id].name;
  const context = r => ({r,c:r.battle,p:r.battle.p,fx:[],target:null,choice:null,damage:0,hit:new Set()});

  function set(u,s,n) {
    if (n>0) u.s[s]=n;
    else delete u.s[s];
  }
  const dec = (u,s,n=1) => set(u,s,get(u,s)-n);
  function once(c,key) {
    if (c.flags[key]) return false;
    c.flags[key] = true;
    return true;
  }
  function heal(ctx,u,n) {
    const actual = Math.min(n,u.max-u.hp);
    if (actual<=0 || !u.hp) return;
    u.hp += actual;
    emit(ctx,'heal',{to:u.uid,n:actual});
  }
  function block(ctx,u,n) {
    const amount = Math.max(0,n+get(u,'dex'));
    u.block += amount;
    if (amount>0) emit(ctx,'block',{to:u.uid,n:amount});
  }
  function gain(ctx,u,s,n,from=null) {
    if (!u.hp || !n) return;
    if(s==='aim') n=Math.min(n,6-get(u,s));
    if(!n) return;
    if (pStatus.includes(s) && get(u,'resist')) {
      dec(u,'resist');
      emit(ctx,'resist',{to:u.uid});
      note(ctx,name(u)+' · '+D.status[s][0]+' 저항');
      return;
    }
    set(u,s,get(u,s)+n);
    emit(ctx,'status',{to:u.uid,s,n});
    if (from?.uid==='p' && u.uid!=='p' && s==='bleed' && once(ctx.c,'bleed')) hook(ctx,'bleed',u);
  }
  function lose(ctx,u,n) {
    const actual = Math.min(n,u.hp);
    if (!actual) return 0;
    u.hp-=actual;
    if (!u.hp) emit(ctx,'death',{to:u.uid});
    if (u.uid==='p' && u.hp>0 && u.hp<=u.max/2 && once(ctx.c,'half')) hook(ctx,'half');
    return actual;
  }
  function fixed(ctx,u,n,type='fixed') {
    if (!u?.hp || n<=0) return 0;
    emit(ctx,type,{to:u.uid,n:Math.min(u.hp,n),raw:n});
    return lose(ctx,u,n);
  }
  function attackValue(from,to,base,bonus=0) {
    return Math.floor(Math.max(0,base+get(from,'strength')+get(from,'temp')+bonus) *
      (get(from,'weak') ? .75 : 1) * (get(to,'vuln') ? 1.5 : 1));
  }
  function hit(ctx,from,to,base,ranged=false,bonus=0,pierce=false) {
    if (!from.hp || !to?.hp) return false;
    if (get(to,'dodge')) {
      dec(to,'dodge');
      emit(ctx,'dodge',{from:from.uid,to:to.uid,ranged,hp:0,shield:0,n:attackValue(from,to,base,bonus)});
      return false;
    }
    const amount = attackValue(from,to,base,bonus);
    const shield = pierce?0:Math.min(amount,to.block);
    to.block-=shield;
    const broke=shield>0 && to.block===0;
    emit(ctx,'hit',{from:from.uid,to:to.uid,n:amount,shield,ranged,hp:Math.min(to.hp,amount-shield)});
    const damage = lose(ctx,to,amount-shield);
    if (from.uid==='p') {
      ctx.damage += damage;
      ctx.hit.add(to.uid);
    }
    if (broke) {
      emit(ctx,'break',{to:to.uid});
      if (to.uid==='p' && once(ctx.c,'break')) hook(ctx,'break',from);
    }
    if (to.hp) {
      fixed(ctx,from,get(to,'counter')+get(to,'spikes'),'counter');
      set(to,'counter',0);
    }
    return true;
  }
  function tickBleed(ctx,u,decay=true) {
    const amount = get(u,'bleed');
    if (!amount || !u.hp) return;
    note(ctx,name(u)+' · '+(decay?'턴 시작 출혈':'즉시 출혈')+' '+amount);
    fixed(ctx,u,amount,decay?'bleed':'bleedBurst');
    if (decay) dec(u,'bleed');
    if (u.uid!=='p' && ctx.p.hp && once(ctx.c,'bleedTick')) hook(ctx,'bleedTick');
  }
  function draw(ctx,n) {
    const c=ctx.c;
    let drew=0;
    for (let i=0; i<n && c.hand.length<CAP; i++) {
      if (!c.deck.length && c.discard.length) {
        c.deck=R.shuffle(ctx.r,c.discard);
        c.discard=[];
        note(ctx,'버린 카드 더미를 섞었습니다.');
        emit(ctx,'shuffle');
      }
      if (!c.deck.length) break;
      c.hand.push(c.deck.pop());
      drew++;
    }
    if (drew) emit(ctx,'draw',{n:drew});
    if (drew<n && c.hand.length===CAP && (c.deck.length||c.discard.length)) {
      note(ctx,'손패가 가득 차 추가 드로우를 멈췄습니다.');
    }
  }
  function fury(ctx,n) {
    const c = ctx.c;
    if(ctx.p.id==='katja') return;
    c.fury+=n;
    emit(ctx,'fury',{to:'p',n});
    while (c.fury>=FURY) {
      c.fury-=FURY;
      c.energy++;
      note(ctx,'아드레날린 폭발 · 스태미나 +1');
      emit(ctx,'burst',{to:'p',n:1});
      hook(ctx,'furyBurst');
    }
  }
  function exhaust(ctx,instance) {
    ctx.c.exhaust.push(instance);
    emit(ctx,'exhaust');
    if (get(ctx.p,'ashes')) block(ctx,ctx.p,get(ctx.p,'ashes')*3);
    if (once(ctx.c,'firstExhaust')) hook(ctx,'firstExhaust');
  }
  function clean(u) {
    for (const status of pStatus) set(u,status,0);
  }
  function take(list,key) {
    const i = list.findIndex(c=>c.key===key);
    return i<0 ? null : list.splice(i,1)[0];
  }
  const targetOps = new Set(['hit','give','bleedHit','burst','feed','combo','turnCombo','spendFuryHit','lowHit','blockHit','ashHit',
    'focusHit','focusPierce','discardHit']);
  const choiceOps = {recover:'discard',burn:'hand',toss:'hand'};

  function hook(ctx,event,target=null) {
    for (const id of ctx.r.relics) {
      const fx = D.relics[id].effects[event];
      if (!fx?.length) continue;
      emit(ctx,'gear',{id});
      note(ctx,D.relics[id].name+' 발동');
      effect({...ctx,target,source:id},fx);
    }
  }

  function effect(ctx,effects) {
    const {c,p,target} = ctx;
    const strike = (u,n,times=1,pierce=false) => {
      for (let i=0;i<times&&u?.hp&&p.hp;i++) {
        const chamber=get(p,'chamber');
        set(p,'chamber',0);
        hit(ctx,p,u,n,ctx.ranged,(ctx.bonus||0)+chamber,pierce);
      }
    };
    for (const [index,[op,a,b]] of effects.entries()) {
      if (!p.hp) break;
      ctx.opIndex=index;
      switch (op) {
        case 'hit': strike(target,a,b); break;
        case 'hitAll': active(c).forEach(u=>strike(u,a)); break;
        case 'focusHit': case 'focusPierce':
          if(target?.hp&&get(p,'aim')>=a) {
            dec(p,'aim',a);
            strike(target,b,1,op==='focusPierce');
          }
          break;
        case 'discardHit': if(c.tossedTurn) strike(target,a); break;
        case 'bleedHit': strike(target,a+(get(target,'bleed') ? b : 0)); break;
        case 'spendFuryHit':
          if (target.hp && c.fury>=a) { c.fury-=a; strike(target,b); }
          break;
        case 'combo': if (c.attacksTurn>a) strike(target,b); break;
        case 'turnCombo': if (c.cardsTurn>a) strike(target,b); break;
        case 'guardCombo': if (c.cardsTurn>a) block(ctx,p,b); break;
        case 'lowHit': strike(target,a+(p.hp<=p.max/2 ? b : 0)); break;
        case 'blockHit': strike(target,a+p.block); break;
        case 'ashHit': strike(target,a+b*Math.min(c.exhaust.length,5)); break;
        case 'give': gain(ctx,target,a,b,p); break;
        case 'giveAll': active(c).forEach(u=>gain(ctx,u,a,b,p)); break;
        case 'spread': active(c).filter(u=>get(u,'bleed')).forEach(u=>gain(ctx,u,'bleed',a,p)); break;
        case 'extraBleed': gain(ctx,target,'bleed',a); break;
        case 'burst': tickBleed(ctx,target,false); break;
        case 'feed': if (get(target,'bleed')) heal(ctx,p,Math.min(a,get(target,'bleed'))); break;
        case 'block': block(ctx,p,a); break;
        case 'buff': gain(ctx,p,a,b); break;
        case 'fury': fury(ctx,a); break;
        case 'draw': draw(ctx,a); break;
        case 'reload':
          gain(ctx,p,'aim',a);
          if(once(c,'reload')) hook(ctx,'reload');
          break;
        case 'hurtDraw': if (c.paid) draw(ctx,a); break;
        case 'energy': c.energy+=a; break;
        case 'openingDraw': c.openingDraw+=a; break;
        case 'openingEnergy': c.energy+=a; break;
        case 'heal': heal(ctx,p,a); break;
        case 'leech': heal(ctx,p,Math.floor(ctx.damage*a)); break;
        case 'payHp':
          c.paid=true;
          fixed(ctx,p,a);
          if (p.hp) {
            fury(ctx,1);
            if (get(p,'rabid')) gain(ctx,p,'strength',get(p,'rabid'));
            if (once(c,'pay')) hook(ctx,'pay');
          }
          break;
        case 'clean': clean(p); break;
        case 'true': fixed(ctx,target,a); break;
        case 'trueAll': active(c).forEach(u=>fixed(ctx,u,a)); break;
        case 'recover': {
          if (c.hand.length>=CAP) break;
          const recovered = take(c.discard,ctx.choice);
          if (recovered) {
            c.hand.push(recovered);
            emit(ctx,'draw',{n:1});
          }
          break;
        }
        case 'burn': {
          const burned = take(c.hand,ctx.choice);
          if (burned) exhaust(ctx,burned);
          break;
        }
        case 'toss': {
          const discarded=take(c.hand,ctx.choice);
          if(!discarded) break;
          c.tossedTurn=(c.tossedTurn||0)+1;
          c.discard.push(discarded);
          note(ctx,card(discarded).name+' 버림');
          const discardedCard=card(discarded);
          const trigger=discarded.up?discardedCard.onDiscardUp||discardedCard.onDiscard:discardedCard.onDiscard;
          if(trigger) effect({...ctx,source:discarded.id},trigger);
          if(once(c,'firstToss')) hook(ctx,'firstToss');
          if(c.tossedTurn===1&&get(p,'magazine')) draw(ctx,get(p,'magazine'));
          break;
        }
      }
    }
    ctx.opIndex=undefined;
  }

  const enemyData=(c,id)=>(c.legacy?D.legacyEnemies:D.enemies)[id];
  function updateIntent(c,u) {
    const data = enemyData(c,u.id);
    if (data.phase && u.phase===null && u.hp<=u.max/2) u.phase=0;
    const next = u.phase===null ? data.pattern[u.cycle%data.pattern.length] :
      data.phase[u.phase===0 ? 0 : 1+((u.phase-1)%(data.phase.length-1))];
    u.intent=next;
  }
  function intent(c,u) {
    const action = u.intent;
    if (!action) return {name:'대기',badges:[['clock','']],parts:['다음 턴부터 행동합니다.']};
    const badges = [], parts = [];
    for (const [op,a,b] of action.effects) {
      switch (op) {
        case 'strike': {
          const n=attackValue(u,c.p,a);
          badges.push(['edge',b ? n+'×'+b : n]);
          parts.push('공격 피해 '+n+(b?' × '+b+'회':'')+'.');
          break;
        }
        case 'block': badges.push(['guard',a+get(u,'dex')]); parts.push('방어도 '+(a+get(u,'dex'))+' 획득.'); break;
        case 'bleed': badges.push(['bleed',a]); parts.push(name(c.p)+'에게 출혈 '+a+'.'); break;
        case 'weak': badges.push(['weak',a]); parts.push(name(c.p)+'에게 약화 '+a+'.'); break;
        case 'vuln': badges.push(['vuln',a]); parts.push(name(c.p)+'에게 취약 '+a+'.'); break;
        case 'dodge': badges.push(['leap',a]); parts.push('회피 '+a+' 획득.'); break;
        case 'heal': badges.push(['heart',a]); parts.push('체력 최대 '+a+' 회복.'); break;
        case 'regen': badges.push(['regen',a]); parts.push('재생 '+a+' 획득. 이번 행동 후부터 회복.'); break;
        case 'strength': badges.push(['strength',a]); parts.push('힘 '+a+' 획득.'); break;
        case 'rally': badges.push(['strength',a]); parts.push('살아 있는 모든 적의 힘 '+a+'.'); break;
        case 'cover': badges.push(['guard',a]); parts.push('살아 있는 모든 적에게 방어도 '+a+'.'); break;
        case 'resist': badges.push(['resist',a]); parts.push('저항 '+a+' 획득.'); break;
        case 'charge': badges.push(['energy','']); parts.push('강력한 공격을 준비합니다.'); break;
        case 'counter': badges.push(['counter',a]); parts.push('다음 적 행동 이전까지 반격 '+a+'.'); break;
        case 'clean': badges.push(['resist','']); parts.push('출혈, 약화, 취약을 제거합니다.'); break;
        case 'summon': badges.push(['supply','']); parts.push(D.enemies[a].name+'을 소환합니다.'); break;
      }
    }
    if (get(u,'bleed')>=u.hp) parts.unshift('현재 출혈 피해로 행동 전에 쓰러집니다.');
    return {name:action.name,badges,parts};
  }

  function addEnemy(c,id,bonus=0,cycle=0) {
    const u = {...unit('e'+c.nextUnit++,Math.max(1,enemyData(c,id).hp+bonus)),id,cycle,phase:null,intent:null};
    c.units.push(u);
    return u;
  }
  function enemyTurn(ctx,u) {
    tickBleed(ctx,u);
    if (!u.hp || !ctx.p.hp) return;
    u.block=0;
    set(u,'counter',0);
    set(u,'charge',0);
    const move=u.intent;
    emit(ctx,'move',{from:u.uid,name:move.name});
    note(ctx,name(u)+' · '+move.name);
    for (const [op,a,b] of move.effects) {
      if (!ctx.p.hp || !u.hp) break;
      switch (op) {
        case 'strike':
          for (let i=0;i<(b||1);i++) hit(ctx,u,ctx.p,a,D.enemies[u.id].ranged);
          break;
        case 'block': block(ctx,u,a); break;
        case 'weak': case 'bleed': case 'vuln': gain(ctx,ctx.p,op,a,u); break;
        case 'resist': case 'dodge': case 'strength': case 'regen': case 'charge': case 'counter':
          gain(ctx,u,op,a); break;
        case 'rally': active(ctx.c).forEach(e=>gain(ctx,e,'strength',a)); break;
        case 'cover': active(ctx.c).forEach(e=>block(ctx,e,a)); break;
        case 'heal': heal(ctx,u,a); break;
        case 'clean': clean(u); break;
        case 'summon': addEnemy(ctx.c,a); note(ctx,D.enemies[a].name+' 등장'); break;
      }
    }
    heal(ctx,u,get(u,'regen'));
    dec(u,'regen');
    dec(u,'weak');
    dec(u,'vuln');
    if (u.phase === null) u.cycle++;
    else u.phase++;
  }

  function beginTurn(ctx) {
    const {c,p}=ctx;
    const first=c.turn===0;
    c.turn++;
    emit(ctx,'turnBegin',{turn:c.turn});
    note(ctx,c.turn+'턴 시작');
    c.energy=3;
    c.attacksTurn=0;
    c.cardsTurn=0;
    c.tossedTurn=0;
    c.paid=false;
    for (const flag of ['bleed','pay','break','power','bleedTick','reload']) delete c.flags[flag];
    if (get(p,'carry')) set(p,'carry',0);
    else p.block=0;
    if (first) {
      hook(ctx,'start');
      if (c.kind!=='fight') hook(ctx,'tough');
    }
    tickBleed(ctx,p);
    if (!p.hp) return;
    hook(ctx,'beforeDraw');
    active(c).forEach(u=>updateIntent(c,u));
    const retained=c.hand.length;
    const opening=first ? c.deck.filter(v=>card(v).traits.includes('innate')) : [];
    for (const v of opening.slice(0,CAP-retained)) c.hand.push(take(c.deck,v.key));
    draw(ctx,Math.max(0,5+c.openingDraw-(c.hand.length-retained)));
    c.openingDraw=0;
    if (get(p,'rev')) fury(ctx,get(p,'rev'));
    if (get(p,'nextFury')) {
      fury(ctx,get(p,'nextFury'));
      set(p,'nextFury',0);
    }
    hook(ctx,'turn');
    if (get(p,'station')) block(ctx,p,get(p,'station'));
    if (get(p,'sentryPost')) gain(ctx,p,'aim',get(p,'sentryPost'));
    if (c.turn===3) hook(ctx,'thirdTurn');
  }

  function start(r,id,bonus=false) {
    const encounter=D.encounters[id];
    const c = {encounter:id,kind:encounter.kind||'fight',bonus,legacy:r.campaign!==2,p:unit('p',r.maxHp),units:[],nextUnit:1,
      turn:0,energy:3,openingDraw:0,fury:0,attacks:0,attacksTurn:0,cardsTurn:0,skills:0,paid:false,flags:{},
      deck:R.shuffle(r,r.deck),hand:[],discard:[],exhaust:[],powers:[],log:[]};
    c.p.hp=r.hp;
    c.p.id=r.character||'jackie';
    const growth=encounter.kind==='boss' ? 0 : Math.max(0,Math.floor(((r.at?.step || 1)-7)/3));
    encounter.units.forEach(([enemy,boost=0],i)=>addEnemy(c,enemy,boost+growth, i && enemy===encounter.units[0][0] ? 1 : 0));
    r.screen='combat';
    r.scene=null;
    r.battle=c;
    beginTurn(context(r));
  }
  function finish(ctx) {
    const {r,c,p,fx}=ctx;
    r.hp=p.hp;
    if (!p.hp) R.defeat(r);
    else if (!active(c).length) R.victory(r);
    return {fx,over:r.screen!=='combat'};
  }

  function usable(c,instance) {
    const v = card(instance);
    if(v.traits.includes('unplayable')) return '사용할 수 없는 저주 카드입니다.';
    if (c.energy<v.cost) return '스태미나가 부족합니다.';
    if (v.effects.some(([op,n])=>op==='payHp' && c.p.hp<=n)) return '소모할 체력이 부족합니다.';
    return '';
  }
  const needsTarget = effects => effects.some(([op])=>targetOps.has(op));
  function choose(c,instance) {
    const op = card(instance).effects.find(([effect])=>choiceOps[effect])?.[0];
    if (!op) return null;
    return {op,cards:c[choiceOps[op]].filter(v=>v.key!==instance.key)};
  }

  function play(r,key,uid,selected) {
    const c=r.battle;
    const instance=c?.hand.find(v=>v.key===key);
    if (!instance || usable(c,instance)) return null;
    const v=card(instance);
    const ctx=context(r);
    ctx.target=active(c).find(u=>u.uid===uid);
    if (needsTarget(v.effects) && !ctx.target) return null;
    const choice=choose(c,instance);
    if (choice?.cards.length) {
      if (!choice.cards.some(v=>v.key===selected)) return null;
      ctx.choice=selected;
    }
    resolveCard(ctx,instance,v);
    return finish(ctx);
  }

  function resolveCard(ctx,instance,v) {
    const {c}=ctx;
    c.energy-=v.cost;
    take(c.hand,instance.key);
    c.cardsTurn=(c.cardsTurn||0)+1;
    note(ctx,v.name+(ctx.target?' → '+name(ctx.target):''));
    if (v.type==='attack') {
      c.attacks++;
      c.attacksTurn++;
      ctx.bonus=get(ctx.p,'edge');
      ctx.ranged=v.ranged;
      set(ctx.p,'edge',0);
    }
    effect(ctx,v.effects);
    if (v.type==='attack' && ctx.p.hp) {
      if (get(ctx.p,'saw')) active(c).filter(u=>ctx.hit.has(u.uid)).forEach(u=>gain(ctx,u,'bleed',get(ctx.p,'saw'),ctx.p));
      if (c.attacksTurn===2) fury(ctx,1);
      if (c.attacks===1) hook(ctx,'firstAttack');
      if (c.attacks%3===0) hook(ctx,'third');
      if (c.attacksTurn===3) {
        if(get(ctx.p,'crossfire')) gain(ctx,ctx.p,'strength',get(ctx.p,'crossfire'));
        for(const u of active(c)) if(enemyData(c,u.id)?.react) {
          block(ctx,u,enemyData(c,u.id).react);
          note(ctx,name(u)+' · 공격 카드 3장에 대응');
        }
      }
    }
    if (v.type==='skill') {
      c.skills=(c.skills||0)+1;
      if(c.skills%3===0) hook(ctx,'thirdSkill');
    }
    if(c.cardsTurn===3) hook(ctx,'thirdCard');
    if (v.type==='power') {
      c.powers.push(instance);
      if (once(c,'power')) hook(ctx,'power');
    } else if (v.traits.includes('exhaust')) exhaust(ctx,instance);
    else c.discard.push(instance);
  }

  function preview(r,instance,uid) {
    const original=r.battle,v=card(instance);
    if(!original || v.traits.includes('unplayable')) return null;
    const copy={...r,battle:structuredClone(original)};
    const ctx=context(copy),c=ctx.c;
    const chosen=active(c).find(u=>u.uid===uid);
    const neutral={...unit('preview',100000),id:active(c)[0]?.id};
    const isArea=v.effects.some(([op])=>op==='hitAll');
    if(!chosen && isArea) c.units=[neutral];
    ctx.target=chosen||neutral;
    if(!chosen&&!isArea&&needsTarget(v.effects)) c.units.push(neutral);
    ctx.choice=choose(c,instance)?.cards[0]?.key;
    resolveCard(ctx,instance,v);
    const target=chosen?.uid||neutral.uid;
    const direct=ctx.fx.filter(f=>f.to===target && f.from!=='p' && ['fixed','bleedBurst'].includes(f.type));
    const hits=ctx.fx.filter(f=>f.to===target&&f.from==='p'&&['hit','dodge'].includes(f.type));
    return {fx:ctx.fx,target,name:chosen?name(chosen):'',hits,
      damage:hits.reduce((n,f)=>n+f.hp,0)+direct.reduce((n,f)=>n+f.n,0),
      blocked:hits.reduce((n,f)=>n+f.shield,0),
      evaded:hits.filter(f=>f.type==='dodge').length};
  }

  function gearCounter(c,id) {
    if(!c) return '';
    if(id==='arms') return c.attacks%3+'/3';
    if(id==='moonStone') return (c.skills||0)%3+'/3';
    if(id==='heavyTac') return Math.min(c.cardsTurn||0,3)+'/3';
    if(id==='persona'||id==='elfDress') return Math.min(c.turn,3)+'/3';
    const flags={razor:'bleed',omerta:'pay',bloodCrown:'pay',armor:'half',sanctuary:'half',force:'firstExhaust',signal:'firstExhaust',necro:'firstExhaust',queen:'power',shoes:'bleedTick',rider:'break',greyReaper:'reload',quickMag:'firstToss'};
    return flags[id]?(c.flags[flags[id]]?'사용됨':'준비'):'';
  }

  function use(r,index,uid) {
    const item=D.items[r.items[index]];
    if (!r.battle || !item) return null;
    const ctx=context(r);
    ctx.target=active(ctx.c).find(u=>u.uid===uid);
    if (item.target && !ctx.target) return null;
    r.items.splice(index,1);
    note(ctx,item.name+' 사용');
    effect(ctx,item.effects);
    return finish(ctx);
  }

  function enemyPhase(ctx,onIntent=()=>{}) {
    const {c,p}=ctx;
    let discarded=0;
    const outgoing=c.hand.splice(0);
    for (const v of outgoing) {
      const traits=card(v).traits;
      if (traits.includes('ethereal')) exhaust(ctx,v);
      else if (traits.includes('retain')) c.hand.push(v);
      else { c.discard.push(v); discarded++; }
    }
    if (discarded>=3) hook(ctx,'discard3');
    heal(ctx,p,get(p,'regen'));
    dec(p,'regen');
    dec(p,'weak');
    const vuln=get(p,'vuln')>0;
    for (const u of active(c)) {
      if (!p.hp || !u.hp) continue;
      onIntent(u,intent(c,u));
      enemyTurn(ctx,u);
    }
    if (vuln) dec(p,'vuln');
    set(p,'counter',0);
    set(p,'temp',0);
  }

  function forecast(r) {
    const projected={...r,battle:structuredClone(r.battle)};
    const views={};
    enemyPhase(context(projected),(u,view)=>{ views[u.uid]=view; });
    return views;
  }

  function end(r) {
    if (!r.battle) return null;
    const ctx=context(r);
    const {c,p}=ctx;
    enemyPhase(ctx);
    if (p.hp && active(c).length) beginTurn(ctx);
    return finish(ctx);
  }

  LS.combat = {start,play,use,end,active,intent,forecast,preview,gearCounter,attackValue,card,needsTarget,choose,usable,enemyData,CAP,FURY};
})();

