'use strict';

(() => {
  const D=LS.data,R=LS.run,C=LS.combat,M=LS.cardView;
  const paths={
    aimmark:'M12 2v5m0 10v5M2 12h5m10 0h5M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14z M10 12h4m-2-2v4',
    ammo:'M4 17 16 5l5-2-2 5L7 20H4z M8 13l4 4m2-10 4 4',
    thorn:'M4 21 20 4m-9 9-6-2 2 6m7-7 1 6 3-2 0-7m-4 4-1-6 5 1',
    moonstone:'M12 2 22 11l-5 10H7L2 11z M14 6a6 6 0 0 0 3 10A6 6 0 1 1 14 6z',
    chip:'M7 7h10v10H7z M10 10h4v4h-4z M9 3v4m6-4v4m-6 10v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4',
    brand:'M12 2l8 5v10l-8 5-8-5V7z M12 2v20 M4 7l16 10 M20 7L4 17',
    heart:'M20.8 5.9a4.5 4.5 0 0 0-6.4 0L12 8.3 9.6 5.9a4.5 4.5 0 0 0-6.4 6.4L12 21l8.8-8.7a4.5 4.5 0 0 0 0-6.4z',
    coin:'M12 2l9 5v10l-9 5-9-5V7z M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9 M12 6v2m0 8v2',
    energy:'M13 2L4 13h7l-1 9 10-12h-7l1-8z',
    edge:'M4 20l4-4m-4-1 5 5M7 17l9-12 5-2-2 5-11 10',
    hack:'M4 20l4-4m-4-1 5 5M7 17l9-12 5-2-2 5-11 10M3 7l5 4m-2-7 5 4',
    guard:'M12 3l8 3v6c0 4.7-4 7.5-8 9-4-1.5-8-4.3-8-9V6l8-3z M8.5 12l2.4 2.4 4.8-5',
    bleed:'M12 2c4 6 7 9.4 7 13a7 7 0 1 1-14 0c0-3.6 3-7 7-13z M8.2 15.5c0 1.6 1 2.8 2.7 3.4',
    weak:'M20 3l-2 7-3 2-1-3-4 1 2-4 8-3z M9 13l2 2-4 4-2-2 4-4z M3 15l6 6m2-10 2 2',
    vuln:'M12 3l8 3v6c0 4-3.3 7-8 9-4.7-2-8-5-8-9V6z M13 4l-3 6 5 2-4 4 1 5',
    dexterity:'M11 5h6v7l4 3v4H8l-2-3 5-3V5z M8 8H2l3 4h4M7 15H3',
    dodge:'M2 6h7c4.5 0 5 12 11 12h2m-4-4 4 4-4 4M16 3l5 5m0-5-5 5',
    tempStrength:'M11 2 4 11h4v5h6v-5h4l-7-9zM3 20h15m2-5 2 2-2 2',
    spikes:'M2 19h20M3 19 5 7l4 7 3-11 3 11 4-7 2 12',
    idleSaw:'M12 4a8 8 0 1 1-7.2 4.5M3 3v6h6m3-1v8m-4-4h8',
    bloodRage:'M12 3 9 8m-2 3c-2 3-3 5-1.5 7.5 2.3 4 9.9 4 12.6-.3C20 14 16 9 12 3z M3 14h5l2-3 3 6 2-3h6',
    salvageGuard:'M3 20h18M4 17l3-4 4 4m0 0 4-6 4 6M15 4h6m-3-3v6',
    adrenaline:'M2 13h5l3-8 4 14 3-6h5',
    prepareFury:'M3 6h16v12H3z M19 9h3v6h-3M6 12h3l2-3 2 6 2-3h2',
    cover:'M3 5v14h5 M6 5h15v14H11m7-10-3 3 3 3',
    sharpen:'M4 20l5-5m-6 1 5 5M8 15 17 5l3-1-1 4-9 9M5 3v6M2 6h6',
    charge:'M3 6l6 6-6 6m6-12 6 6-6 6m6-12 6 6-6 6',
    station:'M5 8h14v7H5zM3 15h18M12 4v4m-2 3h4m-2 4v5m-6 0h12',
    magazine:'M8 5h9v11l-9 3V5z M12 8v7m8-5v9m-8 3 8-3 M4 4v12',
    sentryPost:'M3 9h18v7H3z M8 9l2-5h4l2 5M10 12h4v2h-4zm2 4v5',
    crossfire:'M3 4l17 16m-5 0h5v-5M3 20 20 4m-5 0h5v5',
    pierce:'M11 3v6m0 6v6M4 12h16m-4-4 4 4-4 4',
    reaction:'M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M13 6l-4 6h4l-2 5',
    phase:'M5 19h4V13H5zm5 0h4V8h-4zm5 0h4V3h-4z',
    summon:'M3 8h8v8H3z M8 4h12v12m-3-3 3 3 3-3M5 20h10',
    support:'M4 19v-9m4 4H4m8 5V5m4 4h-4m8 10v-9m-4 4h4',
    clean:'M5 7l6-4 8 8-7 7zM5 7l-2 5 9 8h8M13 6l4 4',
    leap:'M3 10l10-6-4 6h7l-9 5H3m8 1h5l5-4m-7 8h5',
    regen:'M4 12a8 8 0 1 1 2 5.3M4 7v5h5 M12 8v8m-4-4h8',
    resist:'M8 3h8l5 5v8l-5 5H8l-5-5V8z M7 15l8-8m-6 11 9-9',
    strength:'M3 16l4-4 3 2 4-7 6 1 1 5-3 5H7zM7 12l1-4',
    counter:'M3 7h11a5 5 0 0 1 0 10h-3 M7 3 3 7l4 4m8 2-4 4 4 4',
    saw:'M3 16L16 3l1 4 4 1-3 3 1 3-4 1-1 4-4-1-3 3z M6 16l2 2',
    supply:'M3 8l9-5 9 5v10l-9 4-9-4z M3 8l9 4 9-4m-9 4v10m-4-12 8-5',
    map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
    deck:'M8 5h11v15H8zM5 17V3h11m-5 9h5m-4-3h3m-3 6h3',
    discard:'M5 7h14l1 13H4L5 7zm3-4h8m-4 7v6m-3-3 3 3 3-3',
    exhaust:'M5 6h14v14H5zM9 11l6 6m0-6-6 6M9 3h6',
    settings:'M12 4l2-2 2 1 .3 3 2.6 1 2.6 1-.3 3-2 1.5v2l1 2-1.5 2.5-2.6-.3-2 1.3-1 2.4h-2.8l-1.2-2.4-2-1.2-2.5.3L4 17l1-2.5v-2L3 11l-.3-3 2.7-.9 2.4-1.2L8 3l2-1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    fire:'M12 2c3 4 4 6 3 9 2-.5 3-2 3-3 7 8 1 14-6 14C4 22 1 14 8 9c-.5 3 1 4 1 4 1-5 3-7 3-11z M12 15c-3 3-2 6 0 6 3 0 3-3 0-6z',
    event:'M12 2l9 10-9 10-9-10z M9 9a3 3 0 1 1 4.7 2.5C12 12.5 12 13 12 14m0 3h.02',
    elite:'M4 20l14-14m-2-2 5-1-1 5M4 15l5 5M20 20l-6-6m-4-4L4 4l-.5 4m0-4 4-.5m8 17 5-5',
    skull:'M6 17C1 12 4 3 12 3s11 9 6 14v3H6zm2-6h.01m8 0h.01M9 17v3m6-3v3',
    clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2',
    focus:'M3 12l4-4 5-2 5 2 4 4-4 4-5 2-5-2z M12 9v6m-3-3h6',
    x:'M6 6l12 12M6 18 18 6',
    check:'M4 12l5 5L20 6',
    plus:'M12 5v14M5 12h14',
    book:'M4 4h13a3 3 0 0 1 3 3v13H6a2 2 0 0 1-2-2zM4 17a3 3 0 0 1 3-3h13M8 8h8m-8 3h6',
    mark:'M12 22s7-7.8 7-12a7 7 0 1 0-14 0c0 4.2 7 12 7 12zM12 8v4m-2-2h4',
    sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5v2m0 14v2M3 12h2m14 0h2M5.5 5.5 7 7m10 10 1.5 1.5m0-13L17 7M7 17l-1.5 1.5',
    moon:'M20.5 14.4A8.5 8.5 0 0 1 9.6 3.5a9 9 0 1 0 10.9 10.9Z',
    lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
    shuffle:'M3 7h3c4 0 7 10 11 10h4m-3-3 3 3-3 3M3 17h3c1.6 0 3-1.5 4.4-3.5m3.2-3C15 8.5 16 7 18 7h3m-3-3 3 3-3 3',
    bladeMark:'M3 20l2 1 12-9 3-8-8 3-9 12zm4-7 6 6m-9-3 3 3m4-6 6-6',
    shellMark:'M12 3l8 3v7c0 3.8-3.7 6.7-8 8.5-4.3-1.8-8-4.7-8-8.5V6z m0 4 4 1.4v4.1c0 1.8-1.6 3.5-4 5-2.4-1.5-4-3.2-4-5V8.4z',
    powerMark:'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8zM12 8v8m-4-4h8',
    ampoule:'M9 3h6m-5 0v5l-4 8a3 3 0 0 0 3 4h6a3 3 0 0 0 3-4l-4-8V3m-6 11h8',
    medKit:'M3 8h18v12H3z M8 8V5h8v3M12 10v7m-3.5-3.5h7',
    capsule:'M7 3h10v4l2 2v9l-3 3H8l-3-3V9l2-2zm1 4h8m-9 7h10m-8 3h6',
    stewBowl:'M3 12h18c-.5 4.7-3.2 7-7 7h-4c-3.8 0-6.5-2.3-7-7zm5 9h8M8 5c-2 2 2 2 0 4m4-5c-2 2 2 2 0 5m4-4c-2 2 2 2 0 4',
    colaCan:'M8 4h8l2 3v12l-2 1H8l-2-1V7zm0 0 1 2h6l1-2M6 9h12M9 17l6-6',
    bread:'M3 16c0-4 3.8-8 9.7-8 4.2 0 8.3 2.4 8.3 6.6 0 2.2-2 4.4-5.4 4.4H7c-2.7 0-4-1.1-4-3zm5-5 1.6 2.5M13 9l1.6 3',
    mine:'M4 12h16v7H4zM5 12l2-6 2 6m1 0 2-7 2 7m1 0 2-6 2 6M9 16h6',
    syringe:'M7 17l7-11 5 3-7 11-5-3zm9-11 2-3m-1 0 4 2m-9 4 4 2m-6 1 4 2m-6 3-4 4',
    cakeSlice:'M4 11l13-7 3 7v8H4z M4 11h16M4 15h16m-6-9 1-3',
    hourglass:'M6 3h12M6 21h12M7 3v3c0 3 5 5 5 6s-5 3-5 6v3m10-18v3c0 3-5 5-5 6s5 3 5 6v3'
  };
  const assetIcons={hack:'weapon-dual',edge:'weapon-knife',saw:'jackie-r',adrenaline:'jackie-w',leap:'jackie-e',
    rifle:'weapon-rifle',blood:'material-blood',core:'material-core',tree:'material-tree',meteorite:'material-meteorite',mithril:'material-mithril'};
  const consumableMarks={plate:'capsule',cola:'colaCan',coffee:'bread',mine:'mine',serum:'syringe',cake:'cakeSlice'};
  const safe = value => String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const icon = (id,cls='') => `<svg class="ico ${cls}" data-glyph="${safe(id)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]||paths.event}"/></svg>`;
  const itemArt = (id,cls='') => assetIcons[id] ? `<img class="item-art ${cls}" src="art/icons/${assetIcons[id]}.png" alt="" draggable="false">` : icon(id,cls);
  const lootArt = d => d.original?.icon?
    `<img class="item-art" src="art/icons/${d.original.icon}.png" alt="" draggable="false">`:
    itemArt(consumableMarks[d.id]||d.art);
  const originalNote = d=>{
    const item=d.original;
    if(!item) return '';
    return ['원작 · '+item.english+' #'+item.code, [item.grade,item.category].filter(Boolean).join(' · '),
      item.stats.slice(0,4).join(' · '),item.unique.join(' · '),
      item.recipe.length?'원작 조합 · '+item.recipe.map(([,name])=>name).join(' + '):''].filter(Boolean).join('\n');
  };
  const gearEffectMarks={block:'guard',draw:'deck',openingDraw:'deck',energy:'energy',openingEnergy:'energy',
    heal:'heart',runHeal:'heart',maxHp:'heart',extraBleed:'bleed',fury:'adrenaline',true:'bladeMark',trueAll:'bladeMark',clean:'clean'};
  const gearTip = (d,extra='')=>{
    const effects=Array.isArray(d.effects)?d.effects:Object.values(d.effects||{}).flat();
    const marks=new Set(effects.map(([op,s])=>['buff','give','giveAll'].includes(op)?M.statusUI(s).glyph:gearEffectMarks[op]).filter(Boolean));
    return tip(d.name,[d.description,extra,originalNote(d)].filter(Boolean).join('\n\n'))+
      (marks.size?` data-effect-marks="${[...marks].join(' ')}"`:'');
  };
  const tip = (title,body) => `data-tip="${safe(title+'\n'+body)}" aria-describedby="tooltip"`;
  const act = (name,value) => `data-action="${name}"${value===undefined?'':` data-value="${safe(value)}"`}`;
  const btn = (label,action,value,options={}) => `<button type="button" class="btn ${options.cls||''}" ${act(action,value)} ${options.tip||''} ${options.pressed===undefined?'':`aria-pressed="${options.pressed}"`} ${options.disabled?'disabled':''}>${options.icon?icon(options.icon):''}${label}</button>`;
  const iBtn = (label,action,value,i,extra='') => `<button type="button" class="tool" aria-label="${safe(label)}" ${act(action,value)} ${tip(label,'')} ${extra}>${icon(i)}</button>`;
  const def = s => D.status[s]?.[0] || s;
  function effectText([op,a,b]) {
    switch(op) {
      case 'hit': return `피해 ${a}${b?' × '+b+'회':''}`;
      case 'hitAll': return `모든 적에게 피해 ${a}`;
      case 'block': return `방어도 ${a}`;
      case 'give': return `${def(a)} ${b} 부여`;
      case 'giveAll': return `모든 적에게 ${def(a)} ${b}`;
      case 'buff': return `${def(a)} ${b} 획득`;
      case 'draw': return `카드 ${a}장 드로우`;
      case 'reload': return `재장전하고 조준 ${a} 획득`;
      case 'focusHit': return `조준 ${a} 소모 후 추가 타격 ${b} × 1`;
      case 'focusPierce': return `조준 ${a} 소모 후 방어도를 무시하는 타격 ${b} × 1`;
      case 'discardHit': return `이번 턴 카드를 선택해 버렸다면 추가 타격 ${a} × 1`;
      case 'toss': return '손패에서 카드 1장을 골라 버립니다';
      case 'fury': return `아드레날린 ${a} 획득`;
      case 'burst': return '출혈 즉시 발동 (중첩 유지)';
      case 'spread': return `출혈 중인 모든 적에게 출혈 +${a}`;
      case 'feed': return `대상의 출혈만큼 회복 (최대 ${a})`;
      case 'bleedHit': return `피해 ${a}, 출혈 대상에게 타격당 피해 +${b}`;
      case 'spendFuryHit': return `아드레날린이 ${a} 이상이면 ${a} 소모 후 추가 타격 ${b} × 1`;
      case 'combo': return `이번 턴 앞서 공격 카드를 ${a}장 이상 썼다면 추가 타격 ${b} × 1`;
      case 'turnCombo': return `이번 턴 앞서 카드를 ${a}장 이상 썼다면 추가 타격 ${b} × 1`;
      case 'guardCombo': return `이번 턴 앞서 카드를 ${a}장 이상 썼다면 방어도 ${b} 추가`;
      case 'lowHit': return `피해 ${a}, 체력 절반 이하면 타격당 피해 +${b}`;
      case 'blockHit': return `피해 ${a}, 현재 방어도만큼 타격당 피해 증가`;
      case 'ashHit': return `피해 ${a}, 소멸 카드당 타격 피해 +${b} (최대 ${b*5})`;
      case 'payHp': return `체력 ${a} 소모`;
      case 'energy': return `스태미나 +${a}`;
      case 'heal': return `체력 ${a} 회복`;
      case 'clean': return '출혈·약화·취약 제거';
      case 'hurtDraw': return `이번 턴 카드로 체력을 소모했다면 ${a}장 드로우`;
      case 'leech': return `이 카드가 적 체력에 준 피해의 ${Math.round(a*100)}% 회복`;
      case 'recover': return '버린 카드 1장을 골라 손으로';
      case 'burn': return '손패에서 카드 1장을 골라 소멸';
      default: throw new Error('Unknown card effect '+op);
    }
  }
  const furyText = '매 턴 두 번째 공격 카드 사용 시 1, 카드로 체력을 소모할 때마다 1 얻습니다. 5를 모으면 즉시 5를 소모해 스태미나 1을 얻습니다.';
  const passive = r=>R.character(r).passive||(r?.campaign===2?
    '피의 축제 · 전투 승리 시 1장에서 체력 '+D.balance.victoryHeal[0]+', 2장에서 체력 '+D.balance.victoryHeal[1]+'를 회복합니다.':
    '피의 축제 · 전투 승리 시 체력 6을 회복합니다.');
  function cardTip(v) {
    const details=new Set();
    for(const [op,a] of v.effects) {
      if(['give','giveAll','buff'].includes(op)) details.add(a);
      if(['burst','spread','feed','bleedHit','clean'].includes(op)) details.add('bleed');
      if(['fury','spendFuryHit','payHp'].includes(op)) details.add('fury');
      if(['reload','focusHit','focusPierce'].includes(op)) details.add('aim');
    }
    const uses=v.effects.filter(([op])=>op!=='buff'||v.type!=='power').map(effectText);
    const power=v.type==='power'?M.rowsFor(v).filter(r=>r.op==='buff')
      .map(r=>[r.when,r.label,r.value,r.tail].filter(Boolean).join(' ')):[];
    const discard=v.name.endsWith('+')?v.onDiscardUp||v.onDiscard:v.onDiscard;
    return [
      `스태미나 ${v.cost} · ${D.types[v.type]} · ${D.rarities[v.rarity]}`,
      '',
      ...new Set([...uses,...power]),
      ...(discard?['선택해 버릴 때 · '+discard.map(effectText).join(' · ')]:[]),
      ...v.traits.map(s=>D.traits[s].join(' · ')),
      ...(v.type==='attack'?['힘과 약화는 타격마다 적용됩니다. 방어도와 회피도 타격마다 판정합니다. 추가 타격은 공격 카드 사용 횟수를 늘리지 않습니다.']:[]),
      ...(details.size?['']:[]),
      ...[...details].map(s=>s==='fury'?'아드레날린 · '+furyText:D.status[s]?.filter((_,i)=>i!==1).join(' · ')).filter(Boolean)
    ].join('\n');
  }
  const typeMarks={attack:'bladeMark',skill:'shellMark',power:'powerMark'};
  const effectMarks={attack:'bladeMark',guard:'guard',heal:'heart',bleed:'bleed',cycle:'deck'};
  const rarityCuts={basic:0,common:1,rare:2,epic:3,curse:1};
  const traitIcons={ethereal:'hourglass',exhaust:'fire',retain:'lock',innate:'sun',unplayable:'x'};
  function effectRow(row) {
    const glyph=row.glyph||effectMarks[row.tone];
    return `<span class="effect-line ${row.tone?'effect-'+row.tone:''}" data-delta="${row.delta||''}">${glyph?icon(glyph,'effect-glyph'):''}<span>${row.label}</span>${row.value!==''?`<strong>${row.value}</strong>`:''}${row.tail?`<small>${row.tail}</small>`:''}</span>`;
  }
  function effectGroup(row) {
    const state=row.state||'';
    return `<span class="effect-group"${row.test?` data-condition="${row.index}"`:''} data-state="${state}"><span class="effect-trigger"><span>${row.when}</span>
      ${state?`<b class="condition-badge">${row.gauge?row.gauge+' · ':''}${M.stateText[state]}</b>`:''}</span>${effectRow(row)}</span>`;
  }
  function cardContents(v,run,instance,uid) {
    const battle=run?.battle;
    const enemies=battle?C.active(battle):[];
    const previewUid=uid||(enemies.length===1?enemies[0].uid:undefined);
    const live=battle?C.preview(run,instance,previewUid,{potential:true}):null;
    const needsMarkedTarget=!previewUid&&battle&&M.targetSensitive(v,battle);
    const actual=previewUid&&battle&&(uid&&M.hasDamage(v)||v.effects.some(([op])=>op==='leech'||op==='feed'))?
      C.preview(run,instance,previewUid):null;
    const rows=M.rowsFor(v).map(row=>M.liveRow(row,live,needsMarkedTarget,actual));
    const total=live&&M.hasDamage(v)?
      `<span class="damage-total" ${tip('현재 총 피해','방어도와 회피를 적용하기 전의 피해입니다.'+
        (live.relicDamage?'\n유물 피해 '+live.relicDamage+' 포함.':'')+
        (needsMarkedTarget?'\n대상을 가리키면 출혈 조건이 반영됩니다.':''))}>
        ${icon('bladeMark')}<span>총 피해</span><b>${live.total}</b>${needsMarkedTarget?'<small>기본</small>':''}</span>`:'';
    const detail=uid&&actual?.name&&!actual.variable?
      `<span class="target-preview" aria-label="${safe(actual.name)} 예상 체력 감소">체력 −${actual.damage}${actual.blocked?' · 방어 '+actual.blocked:''}${actual.evaded?' · 회피 '+actual.evaded:''}</span>`:
      live?.variable?'<span class="target-preview">버린 카드에 따라 변동</span>':'';
    return {
      effects:rows.filter(row=>!row.when).map(effectRow).join('')+rows.filter(row=>row.when).map(effectGroup).join(''),
      forecast:detail+total
    };
  }
  function updateCardConditions(node,run,instance,targetId) {
    const {effects,forecast}=cardContents(C.card(instance),run,instance,targetId);
    node.querySelector('.card-desc').innerHTML=effects;
    node.querySelector('.card-art-readouts').innerHTML=forecast;
  }
  function cardHTML(instance,o={}) {
    const v=C.card(instance);
    const tag=o.action?'button':'article';
    const attrs=o.action ? `type="button" ${act(o.action,o.value??instance.key)} aria-label="${safe(v.name)}"${o.hand?` data-hand aria-pressed="${!!o.selected}" draggable="false"`:''}` : 'tabindex="0"';
    const ability=v.traits.map(id=>`<span class="trait-mark trait-${id}" ${tip(...D.traits[id])}>${icon(traitIcons[id])}${D.traits[id][0]}</span>`).join('');
    const cuts=rarityCuts[v.rarity];
    const tags=o.hand?[]:M.buildTags(v);
    const {effects,forecast}=cardContents(v,o.run,instance);
    return `<${tag} class="card ${v.type} ${v.rarity} ${instance.up?'upgraded':''} ${o.unusable?'unusable':''} ${o.selected?'selected':''}" ${attrs} ${v.traits.includes('ethereal')?'data-ethereal':''}
       ${tip(v.name,(o.unusable?o.unusable+'\n':'')+cardTip(v))} style="--hand-i:${o.i||0}">
      <span class="card-cost">${v.cost}</span>
      <span class="card-rarity" aria-label="${D.rarities[v.rarity]}">${cuts?'<i></i>'.repeat(cuts):'<i></i>'}</span>
      <span class="card-art" style="--card-art:url('art/cards/${v.owner==='katja'?'katja':'jackie'}/${v.id}.webp')">
        <span class="card-type">${icon(typeMarks[v.type])}${D.types[v.type]}</span>
        <span class="card-art-readouts">${forecast}</span>
      </span>
      <span class="card-face">
        <span class="card-title">${D.cards[v.id].name}${instance.up?'<b>+</b>':''}</span>
        <span class="card-desc">${effects}</span>
        ${ability||o.hand?`<span class="card-foot">${ability}${o.hand?`<kbd>${(o.i+1)%10}</kbd>`:''}</span>`:''}
      </span>
      ${tags.length?`<span class="card-tags">${tags.map(tag=>`<span data-build="${tag}">${M.tags[tag]}</span>`).join('')}</span>`:''}
    </${tag}>`;
  }
  const previewCard=(id,o={})=>cardHTML({id,up:!!o.up,key:id},o);
  function tokenHTML(s,n,player) {
    const [name,,effect]=D.status[s];
    const {tone,glyph}=M.statusUI(s);
    const duration=s==='weak'||s==='vuln';
    const label=name+' '+n+(duration?'턴':'');
    const description=s==='counter'&&!player?'다음 자기 행동 전까지, 받는 첫 공격 타격 후 공격자에게 중첩만큼 고정 피해를 주고 사라집니다.':
      s==='vuln'?effect.replace('재키가','플레이어가'):effect;
    return `<span tabindex="0" class="status st-${s}" data-tone="${tone}" aria-label="${safe(label)}" ${tip(label,description)}>${icon(glyph)}<b>${n}${duration?'<small>턴</small>':''}</b></span>`;
  }
  const intentTones={edge:'attack',guard:'guard',bleed:'bleed',weak:'ailment',vuln:'ailment',dodge:'guard',heart:'heal',
    regen:'heal',strength:'attack',resist:'guard',charge:'attack',counter:'guard',clean:'heal',summon:'power'};
  const traitTones={reaction:'guard',phase:'power',summon:'power',support:'power',regrowth:'heal',
    force:'attack',counter:'guard',resist:'guard',evade:'guard',charge:'attack'};
  function enemyToken(t) {
    return `<span tabindex="0" class="status enemy-trait" data-enemy-trait="${t.id}" data-trait-state="${t.state}" data-tone="${traitTones[t.id]}"
      aria-label="${safe(t.label+' '+t.value)}" ${tip(t.label+' · '+t.value,t.description)}>
      ${icon(t.icon)}<b>${t.value}</b></span>`;
  }
  function unitHealth(u,traits=[]) {
    return `<div class="unit-vitals">
      <div class="health-track" aria-label="체력 ${u.hp} / ${u.max}"><span style="--fill:${100*u.hp/u.max}%"></span><b>${u.hp}<small> / ${u.max}</small></b>
      ${u.block?`<i class="ward" tabindex="0" ${tip('방어도 '+u.block,'공격 피해를 흡수합니다. 자신의 다음 턴 시작 시 사라집니다.')}>${icon('guard')}${u.block}</i>`:''}</div>
      <div class="status-row" aria-label="상태 효과와 고유 능력">${traits.map(enemyToken).join('')}${Object.entries(u.s).map(([s,n])=>tokenHTML(s,n,u.uid==='p')).join('')}</div>
    </div>`;
  }
  function hud(r,saveError) {
    const at=r.at, t=R.time(at?.step||1,r.act), steps=R.actInfo(r).steps;
    const itemData=r.items.map((id,i)=> {
      const data=D.items[id];
      return `<button type="button" class="slot consumable" ${act('item',i)} aria-label="${data.name}" ${gearTip(data,r.screen==='combat'?'':'전투 중에 사용합니다.')}>${lootArt(data)}</button>`;
    });
    while(itemData.length<R.MAX_ITEM) itemData.push(`<span class="slot empty" aria-hidden="true">${icon('plus')}</span>`);
    return `<header class="hud ${r.relics.length>10?'hud-dense':''}">
      <button type="button" class="hud-brand" ${act('home')} ${tip('Lumia Spire','타이틀 화면')}>${icon('brand')}<span>LUMIA <strong>SPIRE</strong></span></button>
      <div class="hud-resources">
        <span class="metric hp" ${tip('체력',R.character(r).name+'의 현재 체력')} tabindex="0">${icon('heart')}<b>${r.hp}</b><span>/ ${r.maxHp}</span></span>
        <span class="metric credits" ${tip('크레딧','상점에서 카드, 장비, 소비품을 구매합니다.') } tabindex="0">${icon('coin')}<b>${r.credits}</b></span>
      </div>
      <div class="hud-loadout">
        ${R.character(r).relic?'':`<button type="button" class="slot passive" ${act('gear')} ${tip('피의 축제',passive(r).split(' · ')[1])} aria-label="장비 및 재키 패시브">${icon('bleed')}</button>`}
        <div class="gear-strip" aria-label="보유 장비">${r.relics.map(id=>{
          const d=D.relics[id], count=C.gearCounter(r.battle,id);
          return `<button type="button" class="slot gear tier-${d.tier}" data-relic="${id}" data-gear-state="${count}" ${act('gear')} ${gearTip(d,count?'현재 '+count:'')} aria-label="${d.name}">${lootArt(d)}${count&&count.includes('/')?`<small class="gear-count">${count}</small>`:''}</button>`;
        }).join('')}</div>
      </div>
      <div class="hud-supplies"><div class="item-strip" aria-label="소비품 ${r.items.length}/${R.MAX_ITEM}">${itemData.join('')}</div>
        ${Object.keys(D.materials).some(id=>R.matAmount(r,id))?`<div class="material-strip">${Object.keys(D.materials).filter(id=>R.matAmount(r,id)).map(id=>{
          const m=D.materials[id];
          return `<button type="button" class="slot mat-slot" ${act('materials')} ${gearTip(m,'보유 '+R.matAmount(r,id)+' · 교환소 작업대 재료')} aria-label="${m.name}">${lootArt(m)}<small class="gear-count">${R.matAmount(r,id)}</small></button>`;
        }).join('')}</div>`:''}</div>
      <div class="hud-end">
        ${saveError?`<span class="save-error" tabindex="0" ${tip('자동 저장 실패','이 브라우저에서 로컬 저장소를 사용할 수 없습니다.')}>저장 실패</span>`:''}
        <div class="day">${icon(t.light==='낮'?'sun':'moon')}<div><b>${r.test?'훈련':t.day+'일차 '+t.light}</b><small>${r.test?'전투 테스트':r.act+'장 · '+(at?.step||0)+' / '+steps}</small></div></div>
        <div class="tools">${r.test?'':iBtn('지도','map',undefined,'map')}${iBtn('현재 덱','deck',undefined,'deck')}${iBtn('설정','settings',undefined,'settings')}</div>
      </div>
    </header>`;
  }
  const backdrop=(art,css='')=>`<div class="backdrop ${css}" style="--scene:url('art/${art}.webp')" aria-hidden="true"></div>`;
  function brand() {
    return `<div class="title-emblem">${icon('brand')}</div><h1 class="title-word">LUMIA <i>SPIRE</i></h1><p class="title-sub">루미아 스파이어</p>`;
  }
  function title(saved,select=false,characterId='jackie') {
    const spec=D.characters[select?characterId:saved?.character||'jackie'];
    return `<main class="title-screen">
      ${backdrop('port','title-back')}
      <div class="hero-art"><div></div><img src="art/${spec.art}.webp" alt="" draggable="false"></div>
      <div class="title-content">
        ${select ?
          `<button class="crumb" type="button" ${act('home')}>${icon('x')} 타이틀로</button>
          <div class="character-roster" aria-label="실험체 선택">${Object.entries(D.characters).map(([id,c])=>
            btn(c.name,'pickCharacter',id,{icon:c.glyph,pressed:id===characterId})).join('')}</div>
          <h1 class="select-name">${spec.name}</h1>
          <p class="select-desc">${spec.description}</p>
          <div class="select-stats"><span>${icon('heart')} 체력 ${spec.hp}</span><span>${icon('deck')} 시작 덱 ${spec.starter.length}장</span></div>
          <span class="passive-line">${icon(spec.glyph)} ${passive({character:characterId,campaign:2})}</span>
          <label class="seed-label" for="seed">회차 시드 <small>선택 사항</small></label>
          <input id="seed" maxlength="32" spellcheck="false" placeholder="자동 생성">
          <div class="main-actions">${btn(spec.name+'로 시작','start',undefined,{icon:spec.glyph,cls:'primary title-btn'})}</div>
          ${saved?'<small class="save-caption">새 실험을 시작하면 기존 회차를 덮어씁니다.</small>':''}` :
          `${brand()}<div class="main-actions">
            ${saved?btn('이어하기','continue',undefined,{icon:'clock',cls:'primary title-btn'}):''}
            ${btn('새 실험','select',undefined,{icon:'edge',cls:(saved?'':'primary ')+'title-btn'})}
            <div class="title-aux">${btn('전투 테스트','lab',undefined,{icon:'focus'})}${iBtn('설정','settings',undefined,'settings')}</div>
          </div>
          ${saved?`<small class="save-caption">${R.character(saved).name} · ${saved.at?safe(saved.at.region):'출발 지점'} · 시드 ${safe(saved.seed)}</small>`:''}`}
      </div>
      <footer class="title-footer"><span>이터널 리턴 비공식 팬게임 · ${D.version}</span><button type="button" ${act('credits')}>만든 사람과 출처</button></footer>
    </main>`;
  }

  function graph(r,preview=false) {
    const steps=R.actInfo(r).steps;
    const point=n=>({x:4.5+(n.step-1+(n.offset||0))*91/(steps-1),y:n.pos===undefined?[25,49,73][n.lane]:8+n.pos*79});
    const open = new Set((r.screen==='map'?R.available(r):[]).map(n=>n.id));
    const path = new Set(r.path);
    const lines=[],nodes=[];
    for (const n of r.map.flat()) {
      const a=point(n);
      for (const id of n.links) {
        const b=point(r.map[n.step].find(m=>m.id===id));
        const state=path.has(n.id)&&path.has(id)?'traveled':n.id===r.at?.id&&open.has(id)?'live':'';
        lines.push(`<path class="${state}" data-from="${n.id}" data-to="${id}" d="M${a.x*10} ${a.y*4} L${b.x*10} ${b.y*4}"/>`);
      }
      const [label,glyph,description]=R.kinds[n.kind];
      const state=n.id===r.at?.id?'current':path.has(n.id)?'past':open.has(n.id)?'open':n.step<=r.path.length?'closed':'future';
      const stateText={current:'현재 위치',past:'방문 완료',open:'이동 가능',closed:'지나친 지역',future:'예정 지역'}[state];
      const when=R.time(n.step,r.act);
      nodes.push(`<button type="button" class="map-node ${n.kind} ${state}" style="--x:${a.x}%;--y:${a.y}%"
        ${act(preview?'map-info':'node',n.id)} data-node="${n.id}" data-region="${label}" ${(preview||state!=='open')?'aria-disabled="true"':''}
        aria-label="${n.step} 구역 ${n.region} · ${label} · ${stateText}" ${tip(label,when.day+'일차 '+when.light+' · '+n.region+' · '+stateText+'\n'+description)}>
        ${icon(glyph)}${state==='past'?`<i>${icon('check')}</i>`:''}
      </button>`);
    }
    const times=Array.from({length:Math.ceil(steps/4)},(_,i)=>`<span>${icon('sun')} ${R.time(i*4+1,r.act).day}일차</span>`).join('');
    return `<div class="map-panel"><div class="map-times">${times}</div><div class="graph" role="group" aria-label="루미아섬 진행 경로">
      <div class="map-days"><i></i><i></i><i></i><i></i></div>
      <svg class="map-links" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>${nodes.join('')}
      <div class="map-control-text"><span>${icon('mark')} ${r.at?safe(r.at.region):'출발 지점'}</span><span data-route-summary>${preview?'전체 경로 보기':r.path.length?'표시된 다음 지역을 선택하세요.':'첫 전투 지역을 선택하세요.'}</span></div>
    </div></div>`;
  }
  function map(r) {
    const fixed=r.map.find(row=>row.every(n=>n.kind==='supply'))?.[0].step;
    return `<main class="map-screen map-act-${r.act}">
      <div class="map-shade"></div><div class="map-body">
        <header class="map-heading"><div><p class="eyebrow">${r.act}장</p><h1>${R.actInfo(r).name}</h1></div>
          <div class="mission">${icon('skull')}<span>목표<strong>${R.actInfo(r).goal}</strong></span></div>
        </header>
        ${graph(r)}
        <div class="legend">${Object.entries(R.kinds).map(([key,[name,glyph]])=>`<span class="${key}">${icon(glyph)}${name}</span>`).join('')}
          ${fixed?`<span class="map-checkpoints">${fixed}구역 보급 · ${r.map.length-1}구역 휴식</span>`:''}</div>
      </div>
    </main>`;
  }

  function fighter(u,c,action,aim) {
    const player=u.uid==='p', data=player?{...D.characters[u.id||'jackie'],description:passive({character:u.id,campaign:c.legacy?1:2})}:C.enemyData(c,u.id);
    const move=player?'':`<span class="intent" tabindex="0" aria-label="${safe(action.name+' '+action.parts.join(' '))}" ${tip(action.name,action.parts.join('\n'))}>
      ${action.badges.map(([glyph,n,tone])=>`<span data-intent="${glyph}" data-tone="${intentTones[glyph]||'power'}" class="${tone==='heavy'?'heavy':''}">${icon(glyph==='edge'?'bladeMark':glyph)}${n!==''?`<b>${n}</b>`:''}</span>`).join('')}</span>`;
    const selectable=!player&&u.hp>0;
    return `<div class="fighter ${player?'player':'enemy'} art-${data.art} ${u.hp?'':'dead'} ${selectable&&aim?'targetable':''}" data-unit="${u.uid}">
      ${move}<div class="fighter-shadow"></div>
      <${selectable?'button':'div'} class="actor" ${selectable?`type="button" ${act('target',u.uid)} data-target="${u.uid}" aria-label="${data.name} 공격 대상으로 선택"`:''} ${tip(data.name,data.description)}>
        <img src="art/${data.art}.webp" alt="" draggable="false">
      </${selectable?'button':'div'}>
      <span class="unit-name">${data.name}</span>${unitHealth(u,player?[]:C.enemyTraits(c,u))}
    </div>`;
  }
  function pile(c,id,name,i) {
    return `<button type="button" class="pile pile-${id}" ${act('pile',id)} ${tip(name,id==='deck'?'상단 순서를 숨긴 드로우 더미를 확인합니다.':'더미에 있는 카드를 확인합니다.')}>
      <span>${icon(i)}<b>${c[id].length}</b></span><small>${name}</small></button>`;
  }
  function battle(r,aim) {
    const c=r.battle, enemies=C.active(c), moves=C.forecast(r), n=c.hand.length;
    const status=aim ? '대상을 선택하세요' : c.log.at(-1) || '';
    return `<main class="battle-screen">
      <section class="arena ${R.time(r.at.step,r.act).light==='밤'?'night':''}" aria-label="전장">
        ${backdrop(r.at.art,'arena-back')}
        <div class="arena-caption"><p>${icon(R.kinds[r.at.kind][1])} ${R.kinds[r.at.kind][0]}</p><h1>${safe(r.at.region)}</h1><p>${safe(D.encounters[c.encounter].name)}</p></div>
        <div class="formation">${fighter(c.p,c,null,false)}
          <div class="enemy-line count-${enemies.length}">
            ${enemies.map(u=>fighter(u,c,moves[u.uid]||{name:'행동 불가',parts:['앞선 적의 행동이나 반격으로 이 적의 행동이 발생하지 않습니다.'],badges:[['clock','']]},!!aim)).join('')}
          </div>
        </div>
        <div id="vfx" aria-hidden="true"></div>
        <div class="arena-tools"><div class="round-marker"><strong>${c.turn}</strong><span>턴</span></div>${iBtn('전투 기록','log',undefined,'book')}</div>
      </section>
      <section class="hand-tray" aria-label="손패 및 전투 조작">
        <aside class="turn-resources">
          <div class="stamina ${c.energy===0?'empty':''}" tabindex="0" ${tip('스태미나 '+c.energy,'매 턴 기본 스태미나 3을 회복합니다. 카드의 왼쪽 위 숫자만큼 소모합니다.')}>
            <div class="stamina-dial">${icon('energy')}<strong>${c.energy}<small>/3</small></strong></div><span>스태미나</span>
          </div>
          ${r.character==='katja'?`<div class="fury rifle-resource" data-tone="resource" tabindex="0" ${tip('조준 '+(c.p.s.aim||0)+'/6',D.status.aim[2])}>
            <span>${icon(M.statusUI('aim').glyph)} 조준 ${c.p.s.aim||0}/6</span><div>${Array.from({length:6},(_,i)=>`<i class="${i<(c.p.s.aim||0)?'filled':''}"></i>`).join('')}</div>
            ${c.p.s.chamber?`<small>${icon(M.statusUI('chamber').glyph)} 다음 타격 +${c.p.s.chamber}</small>`:''}</div>`:
            `<div class="fury" data-tone="resource" tabindex="0" ${tip('아드레날린 '+c.fury+'/5',furyText)}><span>${icon('adrenaline')} 아드레날린</span><div>${Array.from({length:5},(_,i)=>`<i class="${i<c.fury?'filled':''}"></i>`).join('')}</div></div>`}
          ${pile(c,'deck','드로우','deck')}
        </aside>
        <div class="hand-wrap">
          <div class="hand-header"><span ${tip('손패 최대 '+C.CAP+'장','손패가 가득 차면 추가 드로우는 중단되고 카드는 더미에 남습니다.')}>손패 <b>${n}/${C.CAP}장</b></span>
            <div id="battle-callout" class="battle-callout ${aim?'aim':''}">${safe(status)}${aim?'<kbd>Esc</kbd>':''}</div>
          </div>
          <div class="hand" aria-label="현재 손패">${n?c.hand.map((v,i)=>{
            const card=C.card(v);
            return `<div class="hand-slot">${cardHTML(v,{action:'play',hand:true,run:r,i,selected:aim?.kind==='card'&&aim.value===v.key,unusable:C.usable(c,v)})}
              <span class="hand-label ${card.rarity} ${card.type}" aria-hidden="true"><b>${card.cost}</b><span>${safe(card.name)}</span></span></div>`;
          }).join(''):'<p class="empty-hand">손패가 비어 있습니다</p>'}</div>
        </div>
        <aside class="end-controls"><div class="piles">${pile(c,'discard','버림','discard')}${pile(c,'exhaust','소멸','exhaust')}</div>
          ${btn('턴 종료 <kbd>Space</kbd>','endTurn',undefined,{cls:'primary end-turn',
          tip:c.hand.some(v=>C.card(v).traits.includes('ethereal'))?tip('턴 종료','손패에 남은 휘발성 카드가 소멸합니다.'):undefined})}</aside>
      </section>
    </main>`;
  }

  const sceneHead=(eyebrow,title,copy,glyph)=>`<header class="scene-heading"><div class="scene-seal">${icon(glyph)}</div>
    <div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${copy?`<p class="scene-copy">${copy}</p>`:''}</div></header>`;
  const sceneFrame=(r,type,content)=>`<main class="scene ${type}-screen">${backdrop(r.at?.art||'port','scene-back')}<div class="scene-inner">${content}</div></main>`;
  function tile(d,action,value,o={}) {
    return `<button type="button" class="loot-tile ${d.tier?'tier-'+d.tier:''} ${o.cls||''}" ${act(action,value)} ${gearTip(d)} ${o.disabled?'disabled':''}>
      <span class="loot-icon">${lootArt(d)}</span><span class="loot-text"><b>${d.name}</b><small>${d.description}</small></span>
      ${o.price===undefined?'':`<span class="price">${icon('coin')} ${o.price}</span>`}</button>`;
  }
  const option=(label,desc,glyph,action,value,disabled=false,art=null)=>`<button type="button" class="option" ${act(action,value)} ${disabled?'disabled':''}>
      <span class="option-icon">${art?lootArt(art):icon(glyph)}</span><span><b>${label}</b><small>${desc}</small></span></button>`;
  const matChip=(id,n=1)=>`<span class="mat-chip"><span>${lootArt(D.materials[id])}</span>${D.materials[id].name} ×${n}</span>`;
  function rewards(r) {
    const s=r.scene;
    const bossChoice=s.bossGear?.length&&!s.chosenBoss;
    return sceneFrame(r,'reward',`${sceneHead(r.at.region,s.boss?safe(s.name)+' 제압':'전투 승리','',s.boss?'skull':'elite')}
      <div class="reward-summary">${s.credits?`<span>${icon('coin')} 크레딧 +${s.credits}</span>`:''}${s.healed?`<span>${icon('heart')} 체력 +${s.healed}</span>`:''}${s.material?matChip(s.material):''}</div>
      ${!s.cardDone?`<div class="reward-label">${icon('deck')} 카드 1장 선택</div><div class="card-row">${s.cards.map(id=>previewCard(id,{action:'rewardCard',up:s.advance})).join('')}</div>`:''}
      ${s.cardDone&&bossChoice?`<div class="reward-label">2장에 가져갈 보스 유물을 하나 고르세요.</div><div class="loot-row boss-loot">${s.bossGear.map(id=>tile(D.relics[id],'bossGear',id)).join('')}</div>`:''}
      <div class="loot-row">${s.relic?tile(D.relics[s.relic],'rewardGear',s.relic):''}${s.item?tile(D.items[s.item],'rewardItem',s.item):''}</div>
      ${s.advance&&s.cardDone&&!bossChoice?`<p class="reward-label">다음 장으로 이동할 때 잃은 체력의 ${Math.round(R.transitionHeal(r)*100)}%를 회복합니다.${s.chosenBoss?` · ${D.relics[s.chosenBoss].name} 획득`:''}</p>`:''}
      <div class="scene-actions">
        ${!s.cardDone?btn('카드 건너뛰기','skipCard'):''}
        ${btn(s.advance?'2장 진입':s.boss?'실험 종료':'지도로 돌아가기','finishReward',undefined,{cls:'primary',icon:s.boss?'check':'map',disabled:!s.cardDone||!!bossChoice})}
      </div>`);
  }
  function shopScene(r) {
    const s=r.scene;
    return sceneFrame(r,'shop',`${sceneHead(r.at.region,'크레딧 교환소','', 'coin')}
      <div class="stock"><div class="shop-card-stock"><h2>카드</h2><div class="shop-cards">${s.cards.map(o=>`<div class="listing">
        ${previewCard(o.id,{action:o.sold?undefined:'buyCard',unusable:o.sold?'구매 완료':r.credits<o.price?'크레딧이 부족합니다.':''})}
        ${btn(o.sold?'판매 완료':o.price,'buyCard',o.id,{icon:o.sold?'check':'coin',disabled:o.sold||r.credits<o.price,cls:'buy'})}
      </div>`).join('')}</div></div>
      <section class="stock-side"><h2>장비와 소비품</h2>
        ${s.relics.map(o=>tile(D.relics[o.id],'buyGear',o.id,{price:o.sold?'판매됨':o.price,disabled:o.sold||r.credits<o.price})).join('')}
        ${s.items.map(o=>tile(D.items[o.id],'buyItem',o.id,{price:o.sold?'판매됨':o.price,disabled:o.sold||r.credits<o.price})).join('')}
      </section></div>
      <div class="scene-actions">${btn('유물 제작','forge',undefined,{icon:'mithril'})}${btn(s.removed?'제거 서비스 이용 완료':'카드 제거 · '+s.removal,'shopRemove',undefined,{icon:'exhaust',disabled:s.removed||r.credits<s.removal||r.deck.length<=4})}
        ${btn('지도로 돌아가기','leave',undefined,{icon:'map',cls:'primary'})}</div>`);
  }
  function rest(r) {
    const projected={...r};
    R.healRun(projected,Math.floor(r.maxHp*D.balance.restHeal));
    R.runHook(projected,'rest');
    const n=projected.hp-r.hp;
    return sceneFrame(r,'rest',`${sceneHead(r.at.region,'안전 지대','연료통에 불씨만 남아 있다. 한 가지 작업을 끝낼 시간은 충분하다.','fire')}
      <div class="scene-choice">${r.scene.done?`<div class="result-note">${icon('check')} ${safe(r.scene.message)}</div>`:`<div class="options">
        ${option('휴식한다',n?'체력 '+n+' 회복 · '+r.hp+' → '+projected.hp:'체력이 가득 찼습니다.','heart','restHeal',undefined,r.hp>=r.maxHp&&r.deck.some(c=>!c.up&&c.id!=='scar'))}
        ${option('카드를 강화한다','선택한 카드 1장 강화','edge','restUpgrade',undefined,r.deck.every(c=>c.up||c.id==='scar'))}</div>`}
      <div class="scene-actions">${btn('지도로 돌아가기','leave',undefined,{icon:'map',cls:'primary',disabled:!r.scene.done})}</div></div>`);
  }
  function chestLoot(o) {
    if (typeof o==='string'||o.kind==='gear') return D.relics[o.id||o];
    if (o.kind==='item') return D.items[o.id];
    if (o.kind==='material') return {...D.materials[o.id],description:'유물 제작과 교환에 쓰이는 특수 재료입니다.'};
    return {name:'크레딧 '+o.n,art:'coin',description:'교환소에서 사용할 크레딧을 얻습니다.'};
  }
  function supply(r) {
    const s=r.scene;
    const open=s.opened===undefined||s.opened;
    const choices=open?`<div class="options">${s.taken?`<div class="result-note">${icon('check')} ${safe(chestLoot(s.taken).name)} 획득</div>`:
      s.offers.map((o,i)=>typeof o==='string'?tile(D.relics[o],'supplyGear',o):
      tile(chestLoot(o),'chestClaim',i,{cls:'chest-'+o.kind})).join('')||'<div class="result-note">회수할 보급품이 없습니다.</div>'}</div>`:
      `<div class="chest-seal">${icon('supply')}${btn('상자 열기','chestOpen',undefined,{cls:'primary',icon:'lock'})}</div>`;
    return sceneFrame(r,'supply',`${sceneHead(r.at.region,'보급 상자',open?'회수할 보급품을 하나 선택하세요.':'보급 상자의 잠금이 아직 걸려 있습니다.','supply')}
      <div class="scene-choice">${choices}<div class="scene-actions">${btn('지도로 돌아가기','leave',undefined,
        {icon:'map',cls:open?'primary':'',disabled:r.campaign===2&&!open})}</div></div>`);
  }
  function event(r) {
    const s=r.scene,e=R.events[s.key],p=s.pending;
    const content=s.choice===null ?
      e.choices.map(([title,desc,fx],i)=>{
        const matches={mat:D.materials,trade:D.materials,item:D.items,needItem:D.items,needGear:D.relics};
        const reward=fx.map(([op,id,gear])=>op==='make'?D.relics[gear]:matches[op]?.[id]).find(Boolean);
        return option(title,desc,e.icon,'eventChoice',i,!R.eventAllowed(r,fx),reward);
      }).join('') :
      p?.type==='upgrade' ? option('강화할 카드 선택','기본 효과와 강화 효과를 비교합니다.','edge','eventDeck','upgrade') :
      p?.type==='remove' ? option('제거할 카드 선택','선택한 카드가 이번 회차 덱에서 빠집니다.','exhaust','eventDeck','remove') :
      p?.type==='transform' ? option('변환할 카드 선택','한 장을 무작위 카드로 바꿉니다. 강화 상태는 초기화됩니다.','shuffle','eventDeck','transform') :
      p?.type==='item' ? tile(D.items[p.id],'eventItem',p.id) :
      p?.type==='card' ? `<div class="card-row">${p.cards.map(id=>previewCard(id,{action:'eventCard',up:p.up})).join('')}</div>` :
      `<div class="result-note">${icon('check')} ${safe(s.result.join(' · ')||e.choices[s.choice][1])}</div>`;
    return sceneFrame(r,'event',`${sceneHead(r.at.region,e.title,s.choice===null?e.story:'',e.icon)}
      <div class="scene-choice ${p?.type==='card'?'has-cards':''}"><div class="options">${content}</div>
      ${s.choice!==null?`<div class="scene-actions">${btn('지도로 돌아가기','leaveEvent',undefined,{icon:'map',cls:'primary',
        disabled:['upgrade','remove','transform'].includes(p?.type)})}</div>`:''}</div>`);
  }
  function ending(r) {
    const test=r.test,won=r.scene.won;
    return sceneFrame(r,'ending',`${sceneHead(test?'전투 훈련':'회차 기록',
      won?test?'훈련 성공':'루미아섬 생존':test?'훈련 종료':'실험 종료',
      won?test?'설정한 전투에서 승리했습니다.':safe(r.scene.name||D.encounters[R.actInfo(r).boss].name)+' 제압을 마치고 생존했습니다.':
        (r.scene.name?safe(r.scene.name)+' 전투에서 쓰러졌습니다.':R.character(r).name+' 쓰러짐'),won?'check':'skull')}
      ${!test?`<div class="end-stats"><span>방문 구역<b>${r.path.length+(r.completed||[]).reduce((n,a)=>n+a.path.length,0)} / ${r.act===2?R.STEPS+R.actInfo(r).steps:R.STEPS}</b></span><span>전투 승리<b>${r.stats.wins}</b></span><span>장비<b>${r.relics.length}</b></span><span>덱<b>${r.deck.length}장</b></span></div>
        <p class="run-seed">시드 <strong>${safe(r.seed)}</strong></p>`:''}
      <div class="scene-actions">${btn(test?'전투 다시 설정':'새 실험',test?'lab':'select',undefined,{icon:'edge',cls:'primary'})}${btn('타이틀로','home')}</div>`);
  }
  function render(r,mode,saved,aim,saveError,selected) {
    if (mode) return title(saved,mode==='select',selected);
    const scenes={map,combat:battle,reward:rewards,shop:shopScene,rest,supply,event,end:ending,testEnd:ending};
    return hud(r,saveError)+scenes[r.screen](r,aim);
  }

  LS.view={safe,icon,tip,act,btn,iBtn,itemArt,lootArt,gearTip,cardHTML,updateCardConditions,previewCard,graph,render,tile,option,matChip,chestLoot,passive,furyText};
})();

