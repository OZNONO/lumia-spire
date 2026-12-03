'use strict';

(() => {
  const D=LS.data,C=LS.combat;
  const tags={
    bleed:'출혈', fury:'아드레날린', blood:'체력 소모', guard:'방어',
    cycle:'순환', counter:'반격', heal:'회복', multi:'연타', strength:'힘'
  };
  const statusTone={bleed:'bleed',weak:'power',vuln:'power',dex:'guard',dodge:'guard',resist:'guard',
    counter:'guard',carry:'guard',strength:'attack',nextFury:'fury'};
  const tagOps={
    bleed:new Set(['burst','spread','feed','bleedHit']),
    fury:new Set(['fury','spendFuryHit']),
    blood:new Set(['payHp','lowHit','hurtDraw']),
    guard:new Set(['block','blockHit']),
    cycle:new Set(['draw','hurtDraw','recover','burn','ashHit']),
    heal:new Set(['heal','feed','leech']),
    multi:new Set(['combo'])
  };
  const tagBuff={saw:'bleed',rev:'fury',rabid:'blood',ashes:'cycle',spikes:'counter',
    counter:'counter',dex:'guard',dodge:'guard',resist:'guard',carry:'guard',nextFury:'fury',strength:'strength'};
  function buildTags(v) {
    return Object.keys(tags).filter(tag=>v.effects.some(([op,a,b])=>
      tagOps[tag]?.has(op) || (op==='buff'&&tagBuff[a]===tag) ||
      (tag==='bleed'&&a==='bleed') || (tag==='multi'&&op==='hit'&&b>1)
    ) || (tag==='cycle'&&v.traits.some(t=>t==='exhaust'||t==='ethereal')));
  }

  const row=(label,value='',tone='',tail='')=>({label,value,tone,tail});
  const gate=(index,when,primary,test)=>({...primary,when,index,test});
  const persistent=(when,primary)=>({...primary,when});
  const strike=(n,repeat)=>row('피해',n,'attack',repeat?'× '+repeat:'');
  const status=(s,n,label=D.status[s][0])=>row(label,n,statusTone[s]||'power');
  function buff(s,n,isPower) {
    switch(s) {
      case 'saw': return persistent('공격 카드로 맞힌 적마다',row('출혈','+'+n,'bleed'));
      case 'rev': return persistent('매 턴 시작 시',row('아드레날린','+'+n,'fury'));
      case 'rabid': return persistent('카드로 체력을 소모할 때',row('힘','+'+n,'attack'));
      case 'spikes': return persistent('피격 후 생존 시 공격자에게',row('고정 피해',n,'attack'));
      case 'ashes': return persistent('카드가 소멸할 때마다',row('방어도',n*3,'guard'));
      case 'nextFury': return persistent('다음 턴 시작 시',row('아드레날린','+'+n,'fury'));
      case 'carry': return persistent('다음 턴 시작 시',row('남은 방어도 유지','','guard'));
      case 'station': return persistent('매 턴 시작 시',row('방어도',n,'guard'));
      case 'dex': return isPower?row('방어도 획득량','+'+n,'guard'):status(s,n);
      case 'resist': return isPower?row('상태 이상 차단',n,'guard','회'):status(s,n);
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
        case 'fury': rows.push(row('아드레날린','+'+a,'fury')); break;
        case 'burst': rows.push(conditional('출혈 대상',row('출혈 즉시 발동','','bleed'))); break;
        case 'spread': rows.push(conditional('출혈 중인 적마다',row('출혈','+'+a,'bleed'))); break;
        case 'feed': rows.push(conditional('대상의 출혈만큼',row('최대 회복',a,'heal'))); break;
        case 'bleedHit': rows.push(strike(a),conditional('출혈 대상',row('피해','+'+b,'attack'))); break;
        case 'spendFuryHit': rows.push(conditional('아드레날린 '+a+' 소모',row('추가 타격',b,'attack'))); break;
        case 'combo': rows.push(conditional('앞서 공격 '+a+'장',row('추가 타격',b,'attack'))); break;
        case 'turnCombo': rows.push(conditional('앞서 카드 '+a+'장',row('추가 타격',b,'attack'))); break;
        case 'guardCombo': rows.push(conditional('앞서 카드 '+a+'장',row('추가 방어도',b,'guard'))); break;
        case 'lowHit': rows.push(strike(a),conditional('체력이 절반 이하면',row('피해','+'+b,'attack'))); break;
        case 'blockHit': rows.push(row('기본 피해',a,'attack'),conditional('방어도가 있다면',row('방어도만큼 피해 추가','','guard'))); break;
        case 'ashHit': rows.push(strike(a),conditional('소멸 카드당 · 최대 '+(b*5),row('피해','+'+b,'attack'))); break;
        case 'payHp': rows.push(row('체력 소모',a,'bleed')); break;
        case 'energy': rows.push(row('스태미나','+'+a,'fury')); break;
        case 'heal': rows.push(row('체력 회복',a,'heal')); break;
        case 'clean': rows.push(row('출혈·약화·취약 제거','','heal')); break;
        case 'hurtDraw': rows.push(conditional('이번 턴 카드로 체력 소모',row('드로우',a,'cycle','장'))); break;
        case 'leech': rows.push(conditional('적 체력에 준 피해의',row('체력 회복',Math.round(a*100)+'%','heal'))); break;
        case 'recover': rows.push(conditional('버린 카드 더미에서',row('카드 회수',1,'cycle','장'))); break;
        case 'burn': rows.push(conditional('다른 손패가 있다면',row('선택 소멸',1,'cycle','장'))); break;
      }
      for(const r of rows.slice(from)) Object.assign(r,{index:i,op});
    });
    return rows;
  }

  const targetTests=new Set(['burst','feed','bleedHit','spendFuryHit','combo','turnCombo','leech']);
  function previousDamage(c,target,v,index) {
    const strike=v.effects.slice(0,index).find(([op])=>op==='hit');
    if (!strike || target.s.dodge) return 0;
    return Math.max(0,C.attackValue(c.p,target,strike[1],c.p.s.edge||0)-target.block);
  }
  function qualifies(op,c,v,index,target) {
    const a=v.effects[index][1];
    const survives=target && previousDamage(c,target,v,index)<target.hp;
    switch(op) {
      case 'burst': return survives && target.s.bleed>0;
      case 'feed': return target.s.bleed>0 && c.p.hp<c.p.max;
      case 'bleedHit': return target.s.bleed>0;
      case 'spendFuryHit': return c.fury>=a && survives;
      case 'combo': return c.attacksTurn>=a && survives;
      case 'turnCombo': return (c.cardsTurn||0)>=a && survives;
      case 'guardCombo': return (c.cardsTurn||0)>=a;
      case 'leech': return c.p.hp<c.p.max && Math.floor(Math.min(target.hp,previousDamage(c,target,v,index))*a)>0;
      case 'spread': return C.active(c).some(u=>u.s.bleed>0);
      case 'lowHit': return c.p.hp<=c.p.max/2;
      case 'blockHit': return c.p.block>0;
      case 'ashHit': return c.exhaust.length>0;
      case 'hurtDraw': return c.paid;
      case 'recover': return c.discard.length>0;
      case 'burn': return c.hand.length>1;
      default: return false;
    }
  }
  function state(r,c,v,targetId) {
    if (!c || r.test===undefined) return '';
    if (!targetTests.has(r.test)) return qualifies(r.test,c,v,r.index,null)?'ready':'wait';
    const targets=C.active(c).filter(t=>!targetId||targetId===t.uid);
    const count=targets.filter(t=>qualifies(r.test,c,v,r.index,t)).length;
    return !count?'wait':count===targets.length?'ready':'target';
  }
  const stateText={ready:'충족',wait:'미충족',target:'대상별'};
  const attackOps=new Set(['hit','hitAll','bleedHit','lowHit','blockHit','ashHit','combo','spendFuryHit','turnCombo']);
  const mergedBonus=new Set(['bleedHit','lowHit','blockHit','ashHit']);
  function liveRow(row,battle,v,preview) {
    if(!preview) return row;
    const op=row.op;
    const actions=preview.fx.filter(f=>f.opIndex===row.index&&!f.source);
    const hits=actions.filter(f=>f.to===preview.target&&f.from==='p'&&['hit','dodge'].includes(f.type));
    if(op==='ashHit'&&row.test) {
      const n=Math.min(battle.exhaust.length,5),each=v.effects[row.index][2];
      return {...row,when:'소멸 카드 '+n+'장 반영',tail:'장당 +'+each+' · 최대 +'+(each*5),formula:true,value:'+'+(n*each)};
    }
    if(row.test&&mergedBonus.has(op)) return row;
    let current, tail=row.tail;
    if(attackOps.has(op)&&hits.length) {
      current=hits[0].n;
      tail=hits.length>1?'× '+hits.length:'';
    }
    const effects={block:'block',guardCombo:'block',heal:'heal',leech:'heal',feed:'heal',draw:'draw',hurtDraw:'draw',burst:'bleedBurst'};
    if(effects[op]) {
      const matching=actions.filter(f=>f.type===effects[op]&&(op!=='burst'||f.to===preview.target));
      if(matching.length) current=matching.reduce((sum,f)=>sum+(op==='burst'?f.raw:f.n),0);
      else if(!row.test) current=0;
    }
    if(current===undefined) return row;
    const base=Number(row.value);
    let staticBase=base;
    if(op==='burst') staticBase=current;
    return {...row,value:current,tail,delta:current>staticBase?'more':current<staticBase?'less':''};
  }
  LS.cardView={rowsFor,state,stateText,tags,buildTags,liveRow};
})();

