'use strict';

(() => {
  const D = LS.data, R = LS.run;
  const CAP = 10;
  const FURY = 5;
  const REACTION_AT = 3;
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
  function hit(ctx,from,to,base,ranged=false,bonus=0,pierce=false,extra=0) {
    if (!from.hp || !to?.hp) return false;
    const n=attackValue(from,to,base+extra,bonus);
    const baseDamage=extra?attackValue(from,to,base,bonus):n;
    if (get(to,'dodge')) {
      dec(to,'dodge');
      emit(ctx,'dodge',{from:from.uid,to:to.uid,ranged,hp:0,shield:0,n,baseDamage});
      return false;
    }
    const shield = pierce?0:Math.min(n,to.block);
    to.block-=shield;
    const broke=shield>0 && to.block===0;
    emit(ctx,'hit',{from:from.uid,to:to.uid,n,baseDamage,shield,ranged,hp:Math.min(to.hp,n-shield)});
    const damage = lose(ctx,to,n-shield);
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
    const strike = (u,n,times=1,pierce=false,extra=0) => {
      for (let i=0;i<times&&u?.hp&&p.hp;i++) {
        const chamber=get(p,'chamber');
        set(p,'chamber',0);
        hit(ctx,p,u,n,ctx.ranged,(ctx.bonus||0)+chamber,pierce,extra);
      }
    };
    for (const [index,[op,a,b]] of effects.entries()) {
      if (!p.hp) break;
      ctx.opIndex=index;
      const gate=(ready,gauge='')=>{
        if(ctx.conditions&&!ctx.source) ctx.conditions[index]={ready:!!ready,gauge};
        return ready;
      };
      const progress=(n,limit)=>Math.min(Math.max(0,n),limit)+'/'+limit;
      switch (op) {
        case 'hit': strike(target,a,b); break;
        case 'hitAll': active(c).forEach(u=>strike(u,a)); break;
        case 'focusHit': case 'focusPierce':
          if(gate(target?.hp&&get(p,'aim')>=a,progress(get(p,'aim'),a))) {
            dec(p,'aim',a);
            strike(target,b,1,op==='focusPierce');
          }
          break;
        case 'discardHit': if(gate(target?.hp&&c.tossedTurn,progress(c.tossedTurn||0,1))) strike(target,a); break;
        case 'bleedHit': strike(target,a,1,false,gate(get(target,'bleed'))?b:0); break;
        case 'spendFuryHit':
          if (gate(target.hp&&c.fury>=a,progress(c.fury,a))) { c.fury-=a; strike(target,b); }
          break;
        case 'combo': if(gate(target?.hp&&c.attacksTurn>a,progress(c.attacksTurn-1,a))) strike(target,b); break;
        case 'turnCombo': if(gate(target?.hp&&c.cardsTurn>a,progress(c.cardsTurn-1,a))) strike(target,b); break;
        case 'guardCombo': if(gate(c.cardsTurn>a,progress(c.cardsTurn-1,a))) block(ctx,p,b); break;
        case 'lowHit': strike(target,a,1,false,gate(p.hp<=p.max/2)?b:0); break;
        case 'blockHit': strike(target,a,1,false,gate(p.block>0)?p.block:0); break;
        case 'ashHit': {
          const count=Math.min(c.exhaust.length,5);
          strike(target,a,1,false,gate(count>0,progress(count,5))?b*count:0);
          break;
        }
        case 'give': gain(ctx,target,a,b,p); break;
        case 'giveAll': active(c).forEach(u=>gain(ctx,u,a,b,p)); break;
        case 'spread': {
          const marked=active(c).filter(u=>get(u,'bleed'));
          if(gate(marked.length)) marked.forEach(u=>gain(ctx,u,'bleed',a,p));
          break;
        }
        case 'extraBleed': gain(ctx,target,'bleed',a); break;
        case 'burst': if(gate(target.hp&&get(target,'bleed'))) tickBleed(ctx,target,false); break;
        case 'feed': if(gate(get(target,'bleed')&&p.hp<p.max)) heal(ctx,p,Math.min(a,get(target,'bleed'))); break;
        case 'block': block(ctx,p,a); break;
        case 'buff': gain(ctx,p,a,b); break;
        case 'fury': fury(ctx,a); break;
        case 'draw': draw(ctx,a); break;
        case 'reload':
          gain(ctx,p,'aim',a);
          if(once(c,'reload')) hook(ctx,'reload');
          break;
        case 'hurtDraw': if(gate(c.paid)) draw(ctx,a); break;
        case 'energy': c.energy+=a; emit(ctx,'energy',{n:a}); break;
        case 'openingDraw': c.openingDraw+=a; break;
        case 'openingEnergy': c.energy+=a; break;
        case 'heal': heal(ctx,p,a); break;
        case 'leech': {
          const n=Math.floor(ctx.damage*a);
          if(gate(n>0&&p.hp<p.max)) heal(ctx,p,n);
          break;
        }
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
          if(!gate(c.hand.length<CAP&&c.discard.some(v=>v.key===ctx.choice))) break;
          const recovered = take(c.discard,ctx.choice);
          if (recovered) {
            c.hand.push(recovered);
            emit(ctx,'draw',{n:1});
          }
          break;
        }
        case 'burn': {
          const burned = take(c.hand,ctx.choice);
          if(gate(burned)) exhaust(ctx,burned);
          break;
        }
        case 'toss': {
          const discarded=take(c.hand,ctx.choice);
          if(!gate(discarded)) break;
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
  const enemyStrike=(c,n)=>Math.round(n*(c.strikePct??100)/100);
  const inTransition=(u,data)=>!!data.phase&&u.phase===null&&u.hp<=u.max/2;
  const patternMove=(data,cycle,phase)=>phase===null?data.pattern[cycle%data.pattern.length]:
    data.phase[phase===0?0:1+((phase-1)%(data.phase.length-1))];
  function updateIntent(ctx,u) {
    const data=enemyData(ctx.c,u.id);
    if(inTransition(u,data)) {
      u.phase=0;
      emit(ctx,'trait',{to:u.uid,id:'phase'});
    }
    u.intent=patternMove(data,u.cycle,u.phase);
  }
  function intent(c,u,strikes=[]) {
    const action = u.intent;
    if (!action) return {name:'대기',badges:[['clock','']],parts:['다음 턴부터 행동합니다.']};
    if(get(u,'bleed')>=u.hp) {
      return {name:'출혈로 행동 불가',badges:[['bleed',get(u,'bleed')]],parts:['턴 시작 출혈로 쓰러집니다.']};
    }
    const badges = [], parts = [];
    for (const [i,[op,a,b]] of action.effects.entries()) {
      switch (op) {
        case 'strike': {
          const n=strikes[i]??attackValue(u,c.p,enemyStrike(c,a));
          badges.push(['edge',b?n+'×'+b:n,(b||1)*n>=18?'heavy':'']);
          parts.push(b?'피해 '+n+'을 '+b+'회 입힙니다.':'피해 '+n+'을 입힙니다.');
          break;
        }
        case 'block': badges.push(['guard',a+get(u,'dex')]); parts.push('방어도 '+(a+get(u,'dex'))+' 획득.'); break;
        case 'bleed': badges.push(['bleed',a]); parts.push(name(c.p)+'에게 출혈 '+a+'.'); break;
        case 'weak': badges.push(['weak',a]); parts.push(name(c.p)+'에게 약화 '+a+'.'); break;
        case 'vuln': badges.push(['vuln',a]); parts.push(name(c.p)+'에게 취약 '+a+'.'); break;
        case 'dodge': badges.push(['dodge',a]); parts.push('회피 '+a+' 획득.'); break;
        case 'heal': badges.push(['heart',a]); parts.push('체력 최대 '+a+' 회복.'); break;
        case 'regen': badges.push(['regen',a]); parts.push('재생 '+a+' 획득. 이번 행동 후부터 회복.'); break;
        case 'strength': badges.push(['strength',a]); parts.push('힘 '+a+' 획득.'); break;
        case 'rally': badges.push(['strength',a]); parts.push('살아 있는 모든 적의 힘 '+a+'.'); break;
        case 'cover': badges.push(['guard',a]); parts.push('살아 있는 모든 적에게 방어도 '+a+'.'); break;
        case 'resist': badges.push(['resist',a]); parts.push('저항 '+a+' 획득.'); break;
        case 'charge': badges.push(['charge','']); parts.push('다음 행동을 준비합니다.'); break;
        case 'counter': badges.push(['counter',a]); parts.push('다음 적 행동 이전까지 반격 '+a+'.'); break;
        case 'clean': badges.push(['clean','']); parts.push('출혈, 약화, 취약을 제거합니다.'); break;
        case 'summon': badges.push(['summon','']); parts.push(D.enemies[a].name+'을 소환합니다.'); break;
      }
    }
    return {name:action.name,badges,parts};
  }

  function upcoming(u,data,accept) {
    const span=data.pattern.length+(data.phase?.length||0);
    for(let turns=0;turns<=span;turns++) {
      const phase=u.phase!==null?u.phase+turns:turns&&inTransition(u,data)?turns-1:null;
      const move=turns===0?u.intent:patternMove(data,u.cycle+turns,phase);
      const effect=move?.effects.find(([op])=>accept.includes(op));
      if(effect) return {turns,move,effect};
    }
    return null;
  }
  function enemyTraits(c,u) {
    const data=enemyData(c,u.id), traits=[];
    const since=hit=>hit.turns?hit.turns+'턴 뒤':'이번 턴';
    if(data.react) {
      const count=Math.min(c.attacksTurn,REACTION_AT);
      traits.push({id:'reaction',icon:'reaction',label:'반응 방어',value:count+'/'+REACTION_AT,
        state:count===REACTION_AT?'spent':'ready',
        description:'플레이어가 한 턴에 공격 카드를 '+REACTION_AT+'장 사용하면 방어도 '+data.react+
          '을 얻습니다. 별도 대상이나 타격 횟수와 무관하며 턴마다 초기화됩니다.'});
    }
    if(data.phase) {
      const state=u.phase!==null?'active':inTransition(u,data)?'ready':'wait';
      const label=u.id==='omega'?'사격 가속':u.id==='wick'?'위클라인 폭주':'2단계';
      traits.push({id:'phase',icon:'phase',label,value:state==='active'?'활성':state==='ready'?'전환':'50%',state,
        description:'체력 절반 이하에서 다음 턴부터 2단계 공격 패턴으로 전환합니다. 전환 행동은 '+data.phase[0].name+'이며 전투 종료까지 2단계를 유지합니다.'});
    }
    const summon=[...data.pattern,...(data.phase||[])].flatMap(move=>move.effects).find(([op])=>op==='summon');
    if(summon) {
      const when=upcoming(u,data,['summon']);
      const count=active(c).filter(e=>e.id===summon[1]).length;
      const wait=u.phase===null&&data.phase?'2단계':'완료';
      traits.push({id:'summon',icon:'summon',label:'증원',value:when?since(when):count?'활동 '+count:wait,
        state:when?.turns===0?'ready':count?'active':when?'ready':'wait',
        description:(when?since(when)+' '+enemyData(c,when.effect[1]).name+' 소환이 예정되어 있습니다.':
          '현재 패턴 이후 예정된 증원이 없습니다.')+(count?' 현재 증원 대상 '+count+'기 활동 중.':'')});
    }
    const patterns=[
      ['support','support','협동 강화',['rally','cover']],
      ['regrowth','regen','재생 패턴',['heal','regen']],
      ['force','strength','성장 패턴',['strength']],
      ['counter','counter','반격 태세',['counter']],
      ['resist','resist','저항 태세',['resist']],
      ['evade','dodge','회피 태세',['dodge']],
      ['charge','charge','공격 준비',['charge']]
    ];
    const limit=data.phase?1:2;
    let shown=0;
    for(const [id,icon,label,ops] of patterns) {
      if(shown===limit) break;
      const next=upcoming(u,data,ops);
      if(!next) continue;
      const view=intent(c,{...u,intent:next.move,s:{...u.s,bleed:0}});
      traits.push({id,icon,label,value:since(next),state:next.turns?'wait':'ready',
        description:since(next)+' · '+next.move.name+'\n'+view.parts.join('\n')+'\n현재 체력과 패턴이 달라지면 예고가 바뀔 수 있습니다.'});
      shown++;
    }
    return traits;
  }

  function addEnemy(c,id,bonus=0,cycle=0) {
    const hp=Math.max(1,Math.round((enemyData(c,id).hp+bonus)*(c.healthPct??100)/100));
    const u = {...unit('e'+c.nextUnit++,hp),id,cycle,phase:null,intent:null};
    c.units.push(u);
    return u;
  }
  function enemyTurn(ctx,u,strikes) {
    tickBleed(ctx,u);
    if (!u.hp || !ctx.p.hp) return;
    u.block=0;
    set(u,'counter',0);
    set(u,'charge',0);
    const move=u.intent;
    emit(ctx,'move',{from:u.uid,name:move.name});
    note(ctx,name(u)+' · '+move.name);
    for (const [i,[op,a,b]] of move.effects.entries()) {
      if (!ctx.p.hp || !u.hp) break;
      switch (op) {
        case 'strike': {
          const base=enemyStrike(ctx.c,a);
          if(strikes) strikes[i]=attackValue(u,ctx.p,base);
          for (let j=0;j<(b||1);j++) hit(ctx,u,ctx.p,base,enemyData(ctx.c,u.id).ranged);
          break;
        }
        case 'block': block(ctx,u,a); break;
        case 'weak': case 'bleed': case 'vuln': gain(ctx,ctx.p,op,a,u); break;
        case 'resist': case 'dodge': case 'strength': case 'regen': case 'charge': case 'counter':
          gain(ctx,u,op,a); break;
        case 'rally': active(ctx.c).forEach(e=>gain(ctx,e,'strength',a)); break;
        case 'cover': active(ctx.c).forEach(e=>block(ctx,e,a)); break;
        case 'heal': heal(ctx,u,a); break;
        case 'clean': clean(u); break;
        case 'summon':
          addEnemy(ctx.c,a);
          emit(ctx,'trait',{to:u.uid,id:'summon'});
          note(ctx,D.enemies[a].name+' 등장');
          break;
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
    active(c).forEach(u=>updateIntent(ctx,u));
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
    const act=r.test?(id==='omega'?1:id==='wick'?2:encounter.act||1):r.act||1;
    const kind=encounter.kind||'fight';
    const tier=act===1&&kind==='fight'&&encounter.band===0?'early':kind;
    const [healthPct,strikePct]=r.campaign===2?D.balance.combat[act-1][tier]:[100,100];
    const c = {encounter:id,kind,bonus,healthPct,strikePct,legacy:r.campaign!==2,p:unit('p',r.maxHp),units:[],nextUnit:1,
      turn:0,energy:3,openingDraw:0,fury:0,attacks:0,attacksTurn:0,cardsTurn:0,skills:0,paid:false,flags:{},
      deck:R.shuffle(r,r.deck),hand:[],discard:[],exhaust:[],powers:[],log:[]};
    c.p.hp=r.hp;
    c.p.id=r.character||'jackie';
    const growth=r.campaign===2||kind==='boss'?0:Math.max(0,Math.floor(((r.at?.step||1)-7)/3));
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
      if (c.attacksTurn===REACTION_AT) {
        if(get(ctx.p,'crossfire')) gain(ctx,ctx.p,'strength',get(ctx.p,'crossfire'));
        for(const u of active(c)) if(enemyData(c,u.id)?.react) {
          block(ctx,u,enemyData(c,u.id).react);
          emit(ctx,'trait',{to:u.uid,id:'reaction'});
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

  function preview(r,instance,uid,{potential=false}={}) {
    const original=r.battle,v=card(instance);
    if(!original || v.traits.includes('unplayable')) return null;
    const copy={...r,battle:structuredClone(original)};
    const ctx=context(copy),c=ctx.c;
    const chosen=active(c).find(u=>u.uid===uid);
    const neutral={...unit('preview',100000),id:active(c)[0]?.id};
    const isArea=v.effects.some(([op])=>op==='hitAll');
    if(!chosen && isArea) c.units=[neutral];
    if(chosen&&potential) for(const u of active(c)) {
      u.hp=Math.max(u.hp,100000);
      u.block=0;
      for(const id of ['dodge','counter','spikes']) set(u,id,0);
    }
    ctx.target=chosen||neutral;
    if(!chosen&&!isArea&&needsTarget(v.effects)) c.units.push(neutral);
    const choice=choose(c,instance);
    ctx.choice=choice?.cards[0]?.key;
    ctx.conditions={};
    resolveCard(ctx,instance,v);
    const target=chosen?.uid||neutral.uid;
    const direct=ctx.fx.filter(f=>f.to===target&&['fixed','bleedBurst'].includes(f.type));
    const hits=ctx.fx.filter(f=>f.to===target&&f.from==='p'&&['hit','dodge'].includes(f.type));
    const total=hits.reduce((n,f)=>n+f.n,0)+direct.reduce((n,f)=>n+f.raw,0);
    const relicDamage=[...hits,...direct].filter(f=>f.source).reduce((n,f)=>n+(f.raw??f.n),0);
    const variable=choice?.op==='toss'&&new Set(choice.cards.map(v=>{
      const item=card(v);
      return JSON.stringify(v.up?(item.onDiscardUp||item.onDiscard||[]):item.onDiscard||[]);
    })).size>1;
    return {fx:ctx.fx,target,name:chosen?name(chosen):'',hits,conditions:ctx.conditions,total,relicDamage,variable,
      damage:hits.reduce((n,f)=>n+f.hp,0)+direct.reduce((n,f)=>n+f.n,0),
      blocked:hits.reduce((n,f)=>n+f.shield,0),
      evaded:hits.filter(f=>f.type==='dodge').length};
  }

  function gearCounter(c,id) {
    if(!c) return '';
    if(id==='arms'||id==='recoilPad') return c.attacks%3+'/3';
    if(id==='moonStone') return (c.skills||0)%3+'/3';
    if(id==='heavyTac') return Math.min(c.cardsTurn||0,3)+'/3';
    if(id==='persona'||id==='elfDress'||id==='scopeGlass') return Math.min(c.turn,3)+'/3';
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

  function enemyPhase(ctx,onIntent) {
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
      const viewUnit=onIntent?{...u,s:{...u.s}}:null;
      const strikes=onIntent?[]:null;
      enemyTurn(ctx,u,strikes);
      if(onIntent) onIntent(u,intent(c,viewUnit,strikes));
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

  LS.combat = {start,play,use,end,active,intent,forecast,preview,enemyTraits,gearCounter,attackValue,card,needsTarget,choose,usable,enemyData,CAP,FURY};
})();

