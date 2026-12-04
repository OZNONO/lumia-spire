'use strict';

(() => {
  const D=LS.data,C=LS.combat;
  const tags={
    bleed:'출혈', fury:'아드레날린', blood:'체력 소모', guard:'방어',
    cycle:'순환', counter:'반격', heal:'회복', multi:'연타', strength:'힘',
    aim:'조준', toss:'선택 버리기', reload:'재장전', pierce:'관통'
  };
  const statusStyles={
    strength:['attack'],temp:['attack','tempStrength'],dex:['guard','dexterity'],
    weak:['ailment'],vuln:['ailment'],bleed:['bleed'],dodge:['guard','dodge'],regen:['heal'],resist:['guard'],
    counter:['guard'],spikes:['guard','spikes'],saw:['attack'],rev:['resource','idleSaw'],
    rabid:['attack','bloodRage'],ashes:['guard','salvageGuard'],nextFury:['resource','prepareFury'],
    carry:['guard','cover'],edge:['attack','sharpen'],charge:['attack','charge'],station:['guard','station'],
    aim:['resource'],chamber:['resource'],magazine:['resource','magazine'],sentryPost:['resource','sentryPost'],
    crossfire:['attack','crossfire']
  };
  const statusUI=s=>{
    const [tone,glyph=D.status[s][1]]=statusStyles[s];
    return {tone,glyph};
  };
  const tagOps={
    bleed:new Set(['burst','spread','feed','bleedHit']),
    fury:new Set(['fury','spendFuryHit']),
    blood:new Set(['payHp','lowHit','hurtDraw']),
    guard:new Set(['block','blockHit']),
    cycle:new Set(['draw','hurtDraw','recover','burn','ashHit','toss']),
    heal:new Set(['heal','feed','leech']),
    multi:new Set(['combo']),
    aim:new Set(['reload','focusHit','focusPierce']),
    toss:new Set(['toss','discardHit']),
    reload:new Set(['reload']),
    pierce:new Set(['focusPierce'])
  };
  const tagBuff={saw:'bleed',rev:'fury',rabid:'blood',ashes:'cycle',spikes:'counter',
    counter:'counter',dex:'guard',dodge:'guard',resist:'guard',carry:'guard',nextFury:'fury',strength:'strength',
    aim:'aim',magazine:'toss',sentryPost:'aim',crossfire:'multi',chamber:'reload'};
  function buildTags(v) {
    return Object.keys(tags).filter(tag=>v.effects.some(([op,a,b])=>
      tagOps[tag]?.has(op) || (op==='buff'&&tagBuff[a]===tag) ||
      (tag==='bleed'&&a==='bleed') || (tag==='multi'&&op==='hit'&&b>1)
    ) || (tag==='cycle'&&v.traits.some(t=>t==='exhaust'||t==='ethereal')) || (tag==='toss'&&v.onDiscard));
  }

  const row=(label,value='',tone='',tail='')=>({label,value,tone,tail});
  const gate=(index,when,primary,test)=>({...primary,when,index,test});
  const persistent=(when,primary)=>({...primary,when});
  const strike=(n,repeat)=>row('피해',n,'attack',repeat?'× '+repeat:'');
  const extraHit=(n,pierce=false)=>({...row(pierce?'관통 타격':'추가 타격',n,'attack','× 1'),...(pierce?{glyph:'pierce'}:{})});
  const perHit=n=>row('타격당 피해','+'+n,'attack');
  const status=(s,n,label=D.status[s][0])=>({...row(label,n),...statusUI(s)});
  const fury=n=>({...row('아드레날린','+'+n,'resource'),glyph:'adrenaline'});
  function buff(s,n,isPower) {
    switch(s) {
      case 'saw': return persistent('공격 카드로 맞힌 적마다',row('출혈','+'+n,'bleed'));
      case 'rev': return persistent('매 턴 시작 시',fury(n));
      case 'rabid': return persistent('카드로 체력을 소모할 때',status('strength','+'+n));
      case 'spikes': return persistent('피격 후 생존 시 공격자에게',{...row('고정 피해',n),...statusUI('spikes')});
      case 'ashes': return persistent('카드가 소멸할 때마다',row('방어도',n*3,'guard'));
      case 'nextFury': return persistent('다음 턴 시작 시',fury(n));
      case 'carry': return persistent('다음 턴 시작 시',status(s,'','남은 방어도 유지'));
      case 'station': return persistent('매 턴 시작 시',row('방어도',n,'guard'));
      case 'magazine': return persistent('매 턴 처음 선택해서 버릴 때',row('드로우',n,'cycle','장'));
      case 'sentryPost': return persistent('매 턴 시작 시',status('aim','+'+n));
      case 'crossfire': return persistent('매 턴 세 번째 공격 후',status('strength','+'+n));
      case 'dex': return isPower?status(s,'+'+n,'방어도 획득량'):status(s,n);
      case 'resist': return isPower?{...status(s,n,'상태 이상 차단'),tail:'회'}:status(s,n);
      default: return status(s,n);
    }
  }

  function rowsFor(v) {
    const rows=[];
    v.effects.forEach(([op,a,b],i)=>{
      const conditional=(phrase,primary)=>gate(i,phrase,primary,op);
      const from=rows.length;
      switch(op) {
        case 'hit': rows.push(strike(a,b)); break;
        case 'hitAll': rows.push(row('전체 피해',a,'attack')); break;
        case 'block': rows.push(row('방어도',a,'guard')); break;
        case 'give': rows.push(status(a,b)); break;
        case 'giveAll': rows.push(status(a,b,'전체 '+D.status[a][0])); break;
        case 'buff': rows.push(buff(a,b,v.type==='power')); break;
        case 'draw': rows.push(row('드로우',a,'cycle','장')); break;
        case 'reload': rows.push(status('aim','+'+a,'재장전 · 조준')); break;
        case 'focusHit': case 'focusPierce':
          rows.push(conditional('조준 '+a+' 소모',extraHit(b,op==='focusPierce')));
          break;
        case 'discardHit': rows.push(conditional('이번 턴 선택 버리기 후',extraHit(a))); break;
        case 'toss': rows.push(conditional('다른 손패가 있다면',row('선택 버리기',1,'cycle','장'))); break;
        case 'fury': rows.push(fury(a)); break;
        case 'burst': rows.push(conditional('출혈 대상',row('출혈 즉시 발동','','bleed'))); break;
        case 'spread': rows.push(conditional('출혈 중인 적마다',row('출혈','+'+a,'bleed'))); break;
        case 'feed': rows.push(conditional('대상의 출혈만큼',row('최대 회복',a,'heal'))); break;
        case 'bleedHit': rows.push(strike(a),conditional('출혈 대상',perHit(b))); break;
        case 'spendFuryHit': rows.push(conditional('아드레날린 '+a+' 소모',extraHit(b))); break;
        case 'combo': rows.push(conditional('앞서 공격 카드 '+a+'장',extraHit(b))); break;
        case 'turnCombo': rows.push(conditional('앞서 카드 '+a+'장',extraHit(b))); break;
        case 'guardCombo': rows.push(conditional('앞서 카드 '+a+'장',row('추가 방어도',b,'guard'))); break;
        case 'lowHit': rows.push(strike(a),conditional('체력이 절반 이하',perHit(b))); break;
        case 'blockHit': rows.push(strike(a),conditional('현재 방어도만큼',row('타격당 피해 증가','','attack'))); break;
        case 'ashHit': rows.push(strike(a),conditional('소멸 카드당 · 최대 5장',perHit(b))); break;
        case 'payHp': rows.push(row('체력 소모',a,'bleed')); break;
        case 'energy': rows.push({...row('스태미나','+'+a,'resource'),glyph:'energy'}); break;
        case 'heal': rows.push(row('체력 회복',a,'heal')); break;
        case 'clean': rows.push({...row('출혈·약화·취약 제거','','heal'),glyph:'clean'}); break;
        case 'hurtDraw': rows.push(conditional('이번 턴 카드로 체력 소모',row('드로우',a,'cycle','장'))); break;
        case 'leech': rows.push(conditional('적 체력에 준 피해의',row('체력 회복',Math.round(a*100)+'%','heal'))); break;
        case 'recover': rows.push(conditional('버린 카드 더미에서',row('카드 회수',1,'cycle','장'))); break;
        case 'burn': rows.push(conditional('다른 손패가 있다면',row('선택 소멸',1,'cycle','장'))); break;
      }
      for(const r of rows.slice(from)) Object.assign(r,{index:i,op});
    });
    const discard=v.name.endsWith('+')?v.onDiscardUp||v.onDiscard:v.onDiscard;
    for(const [op,a,b] of discard||[]) {
      const result=op==='block'?row('방어도',a,'guard'):op==='energy'?{...row('스태미나','+'+a,'resource'),glyph:'energy'}:status(a,b);
      rows.push(persistent('선택해 버릴 때',result));
    }
    return rows;
  }

  const stateText={ready:'충족',wait:'미충족',target:'대상별'};
  const targetTests=new Set(['burst','feed','bleedHit']);
  const attackOps=new Set(['hit','hitAll','bleedHit','lowHit','blockHit','ashHit','combo','spendFuryHit','turnCombo',
    'focusHit','focusPierce','discardHit']);
  const mergedBonus=new Set(['bleedHit','lowHit','blockHit','ashHit']);
  const hasDamage=v=>v.effects.some(([op])=>attackOps.has(op)||op==='burst');
  const targetSensitive=(v,battle)=>v.effects.some(([op])=>targetTests.has(op))&&C.active(battle).some(u=>u.s.bleed);
  function liveRow(row,preview,needsMarkedTarget,actual) {
    if(!preview) return row;
    const op=row.op;
    if(op==='leech'&&!actual) return {...row,state:'target'};
    if((op==='leech'||op==='feed')&&actual) preview=actual;
    const actions=preview.fx.filter(f=>f.opIndex===row.index&&!f.source);
    const hits=actions.filter(f=>f.to===preview.target&&f.from==='p'&&['hit','dodge'].includes(f.type));
    if(row.test) {
      const condition=preview.conditions[row.index];
      row={...row,state:needsMarkedTarget&&targetTests.has(row.test)?'target':condition?.ready?'ready':'wait',gauge:condition?.gauge};
    }
    if(row.test&&mergedBonus.has(op)) {
      if(row.state!=='ready'||!hits.length) return row;
      return {...row,label:'타격당 피해',value:'+'+(hits[0].n-hits[0].baseDamage)};
    }
    let current, tail=row.tail;
    if(attackOps.has(op)&&hits.length) {
      const values=hits.map(f=>mergedBonus.has(op)?f.baseDamage:f.n);
      if(values.some(n=>n!==values[0])) return {...row,value:values.join(' + '),tail:''};
      current=values[0];
      tail=hits.length>1||row.tail?'× '+hits.length:'';
    }
    const effects={block:'block',guardCombo:'block',heal:'heal',leech:'heal',feed:'heal',draw:'draw',hurtDraw:'draw',burst:'bleedBurst'};
    if(effects[op]&&!preview.variable) {
      const matching=actions.filter(f=>f.type===effects[op]&&(op!=='burst'||f.to===preview.target));
      if(matching.length) current=matching.reduce((sum,f)=>sum+(op==='burst'?f.raw:f.n),0);
      else if(!row.test) current=0;
    }
    const aim=op==='reload'||op==='buff'&&!row.when&&row.label==='조준';
    if(aim) return {...row,value:'+'+actions.filter(f=>f.type==='status'&&f.s==='aim').reduce((n,f)=>n+f.n,0)};
    if((op==='energy'||op==='fury')&&!preview.variable) {
      return {...row,value:'+'+actions.filter(f=>f.type===op).reduce((n,f)=>n+f.n,0)};
    }
    if(current===undefined) return row;
    const staticBase=op==='burst'?current:Number(row.value);
    return {...row,value:current,tail,delta:current>staticBase?'more':current<staticBase?'less':''};
  }
  LS.cardView={rowsFor,stateText,tags,buildTags,liveRow,hasDamage,targetSensitive,statusUI};
})();

