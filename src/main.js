'use strict';

(() => {
  const D=LS.data,R=LS.run,C=LS.combat,V=LS.view;
  const {safe,icon,tip,btn,iBtn,cardHTML,tile,option}=V;
  const game=document.querySelector('#game');
  const dialog=document.querySelector('#overlay');
  const tooltip=document.querySelector('#tooltip');
  const live=document.querySelector('#announce');
  const settingsKey='lumia-spire.settings.v1';
  let speed='normal';
  try {
    speed=localStorage.getItem(settingsKey) || speed;
  } catch {}
  let r=R.load(),mode='title',aim=null,modalState=null,locked=false,saveError=false;
  let drag=null,tipAnchor=null,lab=null,selected='jackie',suppressClick=false;
  const lockInput=()=>locked||dialog.open;

  function persist() {
    saveError=!R.save(r);
  }
  function render() {
    hideTip();
    game.innerHTML=V.render(r,mode,r?.test?R.load():r,aim,saveError,selected);
    layoutHand();
  }
  function layoutHand() {
    const hand=game.querySelector('.hand');
    const cards=hand?.children;
    const card=hand?.querySelector('.card');
    if (!card) return;
    const width=card.offsetWidth;
    const available=hand.clientWidth-18;
    const total=cards.length;
    const gap=Math.min(10,(available-width)/Math.max(1,total-1)-width);
    const step=width+gap;
    const origin=(hand.clientWidth-width-(total-1)*step)/2;
    hand.classList.toggle('compressed',gap<-22);
    hand.classList.toggle('very-compressed',step<72);
    for (const [i,slot] of Array.from(cards).entries()) {
      const center=i-(total-1)/2;
      const fan=total>=8?Math.abs(center)*1.6:0;
      slot.style.setProperty('--x',origin+i*step+'px');
      slot.style.setProperty('--hit',i===total-1?width+'px':Math.min(step,width)+'px');
      slot.style.setProperty('--fan',fan+'px');
      slot.style.setProperty('--tilt',total>=8?center*.95+'deg':'0deg');
    }
  }
  function previewTarget(uid) {
    if (!r?.battle||locked) return;
    const key=drag?.active?drag.key:aim?.kind==='card'?aim.value:null;
    const instances=key===null ? r.battle.hand.filter(v=>C.needsTarget(C.card(v).effects)||C.card(v).effects.some(([op])=>op==='hitAll')) :
      r.battle.hand.filter(v=>v.key===key);
    for(const v of instances) {
      const node=cardSource(v.key);
      if(node) V.updateCardConditions(node,r,v,uid);
      if(drag?.ghost&&v.key===drag.key) V.updateCardConditions(drag.ghost,r,v,uid);
    }
  }
  function commit(message='') {
    persist();
    render();
    if (message) live.textContent=message;
  }
  function flash(message) {
    live.textContent=message;
    const line=game.querySelector('#battle-callout');
    if (line) {
      line.textContent=message;
      line.classList.add('warn');
    }
  }
  function show(title,content,cls='') {
    hideTip();
    dialog.className='dialog '+cls;
    dialog.innerHTML=`<div class="dialog-frame"><header><h2 id="overlay-title">${title}</h2>${iBtn('닫기','close',undefined,'x')}</header><div class="dialog-body">${content}</div></div>`;
    if (!dialog.open) dialog.showModal();
  }
  function close() {
    hideTip();
    if (dialog.open) dialog.close();
    modalState=null;
  }
  dialog.addEventListener('cancel',event=>{
    event.preventDefault();
    close();
  });
  dialog.addEventListener('click',e=>{ if(e.target===dialog) close(); });

  const pileNames={deck:'드로우 더미',discard:'버린 카드',exhaust:'소멸한 카드',powers:'활성 파워'};
  const collection=list=>list.length ?
    `<div class="card-grid">${list.map(v=>cardHTML(v)).join('')}</div>` : '<p class="empty-state">표시할 카드가 없습니다.</p>';
  const sorted=list=>list.slice().sort((a,b)=>C.card(a).name.localeCompare(C.card(b).name,'ko')||a.key-b.key);
  function inspectDeck(catalog=false,tag='all',owner=r?.character||selected) {
    modalState={type:'deckList',catalog,owner};
    const all=R.cardPool({character:owner}).map(({id},key)=>({id,key,up:false}));
    const list=catalog ? all : r?.deck||[];
    const labels=LS.cardView.tags;
    const supported=new Set(list.flatMap(v=>LS.cardView.buildTags(C.card(v))));
    const filtered=tag==='all'?list:list.filter(v=>LS.cardView.buildTags(C.card(v)).includes(tag));
    show(catalog?D.characters[owner].name+' 카드 도감':'현재 덱',`<div class="dialog-toolbar deck-tools"><b>${filtered.length} / ${list.length}장</b>
      ${catalog?Object.entries(D.characters).map(([id,c])=>btn(c.name,'catalogOwner',id,{pressed:owner===id})).join(''):''}
      ${btn(catalog?'현재 덱':'카드 도감',catalog?'deck':'catalog',undefined,{icon:'book',disabled:catalog&&!r})}</div>
      <div class="deck-filters" aria-label="빌드 태그">${[['all','전체'],...Object.entries(labels).filter(([key])=>supported.has(key))].map(([key,label])=>
        btn(label,'deckTag',key,{pressed:key===tag,cls:'small'})).join('')}</div>${collection(sorted(filtered))}`,'wide');
  }
  function inspectPile(id) {
    const list=r.battle?.[id];
    if (!list) return;
    const pills=Object.entries(pileNames).map(([key,name])=>btn(name+' '+r.battle[key].length,'pile',key,{cls:key===id?'primary':''})).join('');
    show(pileNames[id],`<div class="dialog-toolbar pile-tabs">${pills}</div>
      ${id==='deck'?'<p class="dialog-copy">카드는 이름순으로 표시합니다.</p>':''}${collection(id==='deck'?sorted(list):list.slice().reverse())}`,'wide');
  }
  function gearBook() {
    show('패시브 및 장비',`<div class="passive-note">${icon(R.character(r).glyph)} ${V.passive(r)}</div><div class="owned-grid">${r.relics.length?
      r.relics.map(id=>{const d=D.relics[id];return `<article class="owned tier-${d.tier}" tabindex="0" ${V.gearTip(d)}><span class="loot-icon">${V.lootArt(d)}</span><div><b>${d.name}</b><small>${D.tiers[d.tier]} · ${d.description}</small></div></article>`;}).join(''):
      '<p class="empty-state">보유한 장비가 없습니다.</p>'}</div>`);
  }
  function materials(forge=false) {
    const bag=Object.keys(D.materials).filter(id=>R.matAmount(r,id)).map(id=>V.matChip(id,R.matAmount(r,id))).join('');
    const rows=R.recipes(r).filter(o=>R.matAmount(r,o.id)>0);
    const recipes=forge?rows.map(o=>{
      const d=D.relics[o.gear], m=D.materials[o.id];
      return tile({...d,description:m.name+' ×1 · '+d.description},'forgeCraft',o.id+'/'+o.gear,{price:o.owned?'보유 중':o.price,disabled:!o.ready});
    }).join(''):'';
    show(forge?'교환소 작업대':'특수 재료',`<div class="material-summary">${bag||'보유한 특수 재료가 없습니다.'}</div>
      ${forge?`<div class="options forge-offers">${recipes||'<p>재료를 획득하면 제작할 수 있는 유물이 표시됩니다.</p>'}</div>`:
      '<p>보급 상자, 정예 전투, 이벤트에서 얻을 수 있습니다. 상점의 유물 제작이나 일부 이벤트 거래에 사용합니다.</p>'}`);
  }
  function settings(message='',hasError=false) {
    const options=[['normal','기본'],['fast','빠르게'],['skip','연출 생략']];
    const saved=r&&!r.test?r:R.load();
    show('설정',`<section class="settings-row"><h3>전투 연출</h3><div class="setting-controls">${options.map(([id,label])=>
      btn(label,'speed',id,{pressed:speed===id,cls:speed===id?'primary':''})).join('')}</div></section>
      <section class="settings-row"><h3>조작</h3><div class="help-keys"><dl><dt>손패 카드 선택</dt><dd><kbd>1</kbd>–<kbd>0</kbd></dd>
      <dt>턴 종료</dt><dd><kbd>Space</kbd></dd><dt>대상 선택 취소 · 창 닫기</dt><dd><kbd>Esc</kbd></dd></dl>
      <p>카드를 적 위로 끌어 놓거나, 카드를 고른 뒤 대상을 클릭하세요.</p></div></section>
      <section class="settings-row"><h3>저장 데이터</h3><p>${D.version} · 저장 형식 v${LS.saves.version}</p>
      <div class="setting-controls">${btn('JSON 내보내기','saveExport',undefined,{icon:'deck',disabled:!saved})}
      ${btn('JSON 가져오기','savePick',undefined,{icon:'shuffle'})}<input id="save-file" type="file" accept=".json,application/json" hidden></div>
      <p>파일로 내보내면 다른 브라우저에서도 이어서 플레이할 수 있습니다.</p>
      ${message?`<p class="save-message ${hasError?'warn':''}" role="status">${safe(message)}</p>`:''}</section>
      <div class="settings-actions">${btn('카드 도감','catalog',undefined,{icon:'book'})}${mode?'':btn('타이틀로','home',undefined,{icon:'brand'})}</div>`,'settings-dialog');
  }
  function exportSave() {
    const saved=r&&!r.test?r:R.load();
    if(!saved) return;
    const url=URL.createObjectURL(new Blob([LS.saves.encode(saved)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='lumia-spire-'+saved.character+'.json';
    link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function inspectImport(input) {
    const file=input.files[0];
    if(!file) return;
    try {
      if(file.size>LS.saves.maxBytes) throw new Error('저장 파일이 너무 큽니다.');
      const imported=LS.saves.decode(await file.text());
      if(!input.isConnected||!dialog.open) return;
      const overwrite=LS.saves.exists()||!!(r&&!r.test);
      modalState={type:'importSave',imported};
      show('저장 데이터 가져오기',`<p>${R.character(imported).name} · ${imported.act}장 · 시드 ${safe(imported.seed)}</p>
        <p>${overwrite?'가져오면 현재 브라우저에 저장된 회차를 덮어씁니다.':'이 회차를 현재 브라우저에 저장합니다.'}</p>
        <div class="settings-actions">${btn('취소','settings')}${btn(overwrite?'덮어쓰기':'가져오기','saveConfirm',undefined,{cls:'primary'})}</div>`);
    } catch(e) {
      if(input.isConnected&&dialog.open) settings(e.message||'저장 파일을 읽지 못했습니다.',true);
    }
  }
  function credits() {
    show('만든 사람과 출처',`<p>루미아 스파이어는 이터널 리턴의 세계관을 바탕으로 만든 비공식 팬게임입니다.</p>
      <p>이터널 리턴 캐릭터와 아이콘은 © Nimble Neuron 및 각 권리자에 귀속됩니다.</p>
      <p>기존 프로젝트에서 옮겨 온 에셋과 새로 만든 일러스트의 출처는 <a href="ASSETS.md" target="_blank" rel="noopener">에셋 기록</a>에 있습니다.</p>`);
  }

  function openDeckAction(op,origin,key=null) {
    modalState={type:'deckAction',op,origin,key};
    const title={upgrade:'카드 강화',remove:'카드 제거',transform:'카드 변환'}[op];
    if (key!==null) {
      const c=r.deck.find(v=>v.key===key);
      if (!c) return;
      show(title,`<div class="compare"><div><span>현재 카드</span>${cardHTML(c)}</div>
        ${op==='upgrade'?`<div><span>강화 결과</span>${cardHTML({...c,up:true})}</div>`:''}</div>
        ${op==='remove'?'<p class="dialog-copy">이 카드를 이번 회차 덱에서 제거합니다.</p>':op==='transform'?'<p class="dialog-copy">같은 자리에 무작위 카드 한 장을 넣습니다.</p>':''}
        <div class="scene-actions">${btn('다시 고르기','deckBack')}${btn(title+' 확정','deckConfirm',key,{icon:op==='upgrade'?'edge':op==='transform'?'shuffle':'exhaust',cls:'primary'})}</div>`,'compare-dialog');
    } else {
      const valid=r.deck.filter(v=>op!=='upgrade'||!v.up&&v.id!=='scar');
      show(title,`<div class="card-grid">${sorted(valid).map(v=>cardHTML(v,{action:'deckPick'})).join('')}</div>`,'wide');
    }
  }
  function confirmDeck() {
    if (modalState?.type!=='deckAction') return;
    const {op,origin,key}=modalState;
    const index=r.deck.findIndex(v=>v.key===key);
    if (index<0) return;
    const instance=r.deck[index];
    const previousName=C.card(instance).name;
    if (op==='upgrade') {
      if (instance.up||instance.id==='scar') return;
      instance.up=true;
      r.stats.upgraded++;
    } else if(op==='transform') {
      R.transform(r,instance);
    } else {
      if (r.deck.length<=4) return;
      if (origin==='shop') {
        if (r.credits<r.scene.removal||r.scene.removed) return;
        r.credits-=r.scene.removal;
        r.scene.removed=true;
        r.removals++;
      }
      r.deck.splice(index,1);
    }
    const message=op==='transform'?previousName+' → '+C.card(instance).name:C.card(instance).name+(op==='upgrade'?' 강화 완료':' 제거 완료');
    if (origin==='rest') r.scene={done:true,message};
    if (origin==='event') {
      r.scene.pending=null;
      r.scene.result.push(message);
    }
    close();
    commit(message);
    if (op==='upgrade'&&speed!=='skip') game.querySelector('.result-note')?.classList.add('just-upgraded');
  }
  function openItem(id,origin,slot) {
    const data=D.items[id];
    if (!data) return;
    if (r.items.length===R.MAX_ITEM && slot===undefined) {
      modalState={type:'replaceItem',id,origin};
      show(data.name+' 획득',`<p>소비품 칸이 가득 찼습니다. 교체할 소비품을 선택하세요.</p><div class="options">
        ${r.items.map((item,i)=>tile(D.items[item],'replaceItem',i)).join('')}</div>`);
      return;
    }
    const offer=origin==='shop'?r.scene.items.find(o=>o.id===id&&!o.sold):null;
    if (origin==='shop'&&(!offer||r.credits<offer.price)) return;
    if (!R.addItem(r,id,slot)) return;
    if (offer) {
      offer.sold=true;
      r.credits-=offer.price;
    }
    if (origin==='reward') r.scene.item=null;
    if (origin==='chest') r.scene.taken={kind:'item',id};
    if (origin==='event') {
      r.scene.pending=null;
      r.scene.result.push(data.name+' 획득');
    }
    close();
    commit(data.name+' 획득');
    sparkle(game.querySelector('.item-strip .slot:not(.empty):last-of-type'));
  }
  function gainGear(id) {
    if (!R.obtain(r,id)) return;
    commit(D.relics[id].name+' 획득');
    sparkle(game.querySelector('.gear-strip .slot:last-child'));
  }
  function sparkle(el) {
    if (speed!=='skip') el?.classList.add('loot-flash');
  }
  function deal(kept=[]) {
    if (speed==='skip') return;
    for (const v of r.battle?.hand || []) {
      if (!kept.includes(v.key)) cardSource(v.key)?.classList.add('dealt');
    }
  }

  function newLab() {
    return {encounter:'wick',deck:D.starter.map(id=>({id,up:false})),relics:[],items:['med','plate','mine']};
  }
  function labView() {
    lab ??= newLab();
    const preset=(id,label)=>btn(label,'labPreset',id,{cls:'small'});
    const ids=(data,list,id)=>Object.keys(data).map(key=>`<option value="${key}" ${key===id?'selected':''}>${safe(data[key].name)}${list?' · '+list(data[key]):''}</option>`).join('');
    show('전투 테스트',`<p class="dialog-copy">적과 덱, 장비, 소비품을 지정해 매번 같은 시드의 전투를 시작합니다.</p>
      <div class="lab"><div class="lab-settings">
        <label>전투 구성<select id="lab-enemy">${ids(D.encounters,null,lab.encounter)}</select></label>
        <label>추가할 카드<select id="lab-card">${ids(D.cards,v=>D.types[v.type])}</select></label>
        <div class="dialog-toolbar">${btn('카드 추가','labAddCard',undefined,{icon:'plus'})}${btn('강화 카드 추가','labAddCard','plus',{icon:'plus'})}</div>
        <label>장비<select id="lab-gear">${ids(D.relics)}</select></label>${btn('장비 추가','labAddGear',undefined,{icon:'plus'})}
        <label>소비품<select id="lab-item">${ids(D.items)}</select></label>${btn('소비품 추가','labAddItem',undefined,{icon:'plus',disabled:lab.items.length>=3})}
      </div><div class="lab-build">
        <div class="dialog-toolbar">${preset('starter','시작 덱')}${preset('bleed','출혈')}${preset('tempo','연속 공격')}${preset('ash','소멸·반격')}${preset('empty','비우기')}</div>
        <h3>덱 · ${lab.deck.length}장</h3><div class="chips">${lab.deck.map((c,i)=>btn(C.card(c).name,'labRemoveCard',i,{icon:'x',cls:'chip'})).join('')}</div>
        <h3>장비 · ${lab.relics.length}개</h3><div class="chips">${lab.relics.map((id,i)=>btn(D.relics[id].name,'labRemoveGear',i,{icon:'x',cls:'chip'})).join('')}</div>
        <h3>소비품 · ${lab.items.length}/3</h3><div class="chips">${lab.items.map((id,i)=>btn(D.items[id].name,'labRemoveItem',i,{icon:'x',cls:'chip'})).join('')}</div>
      </div></div><div class="scene-actions">${btn('전투 시작','labStart',undefined,{icon:'elite',cls:'primary',disabled:!lab.deck.length})}</div>`,'wide');
  }
  const labPresets={
    starter:[D.starter,[]], empty:[[],[]],
    bleed:[['hack','serration','artery','feeding','reopen','massacre','chainsaw','brace','brace','stitch'],['razor','shoes']],
    tempo:[['hack','flurry','crosscut','rev','hunt','overdrive','execution','crossguard','parry','brace'],['arms','sword','sample']],
    ash:[['discard','flare','ashes','lastblade','rewind','parry','mirror','riposte','barricade','brace'],['force','rider']]
  };

  function pause(ms) { return new Promise(resolve=>setTimeout(resolve,ms)); }
  function popup(el,node,variant,label) {
    if (!node || !el) return;
    const stage=el.getBoundingClientRect(),at=node.getBoundingClientRect();
    const s=document.createElement('span');
    s.className='pop '+variant;
    s.style.left=(at.left-stage.left+at.width*.56+(Math.random()*22-11))+'px';
    s.style.top=(at.top-stage.top+at.height*.32)+'px';
    s.textContent=label;
    el.append(s);
    s.addEventListener('animationend',()=>s.remove(),{once:true});
  }
  function animateImpact(event,layer,duration) {
    const from=event.from&&game.querySelector('[data-unit="'+event.from+'"] .actor');
    const to=event.to&&game.querySelector('[data-unit="'+event.to+'"] .actor');
    const actor=to?.closest('.fighter');
    if (event.type==='hit'||event.type==='dodge') {
      if (from && to) {
        const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
        const dx=Math.sign(b.left-a.left)*Math.min(80,Math.abs(b.left-a.left)*.2);
        if (event.ranged) {
          const stage=layer.getBoundingClientRect(),bolt=document.createElement('span');
          bolt.className='projectile';
          bolt.style.left=(a.left+a.width/2-stage.left)+'px';
          bolt.style.top=(a.top+a.height*.55-stage.top)+'px';
          layer.append(bolt);
          bolt.animate([{transform:'translateX(0) scale(.5)'},{transform:'translateX('+(b.left+b.width/2-a.left-a.width/2)+'px) scale(1.3)'}],
            {duration,easing:'ease-in'}).onfinish=()=>bolt.remove();
        } else from.animate([{transform:'translateX(0)'},{transform:'translateX('+dx+'px)',offset:.37},{transform:'translateX(0)'}],{duration,easing:'ease-out'});
      }
      if (event.type==='dodge') {
        popup(layer,to,'defend','회피');
      } else {
        to?.animate([{filter:'brightness(1)'},{filter:'brightness(2.3) saturate(.6)',transform:'translateX(8px)'},{filter:'brightness(1)'}],{duration});
        if (event.hp) popup(layer,to,'damage','−'+event.hp);
        if (event.shield) popup(layer,to,'defend','방어 '+event.shield);
      }
    }
    if (['fixed','bleed','bleedBurst','counter'].includes(event.type)) popup(layer,to,event.type.startsWith('bleed')?'bleed-pop':'damage',
      (event.type==='bleed'?'출혈 ':event.type==='bleedBurst'?'즉시 출혈 ':'')+'−'+event.n);
    if (event.type==='heal') popup(layer,to,'healing','+'+event.n);
    if (event.type==='block') popup(layer,to,'defend','방어 +'+event.n);
    if (event.type==='break') actor?.classList.add('shield-break');
    if (event.type==='death') actor?.classList.add('fading');
    if (event.type==='status' && D.status[event.s]) popup(layer,to,'status-pop',D.status[event.s][0]+' '+event.n);
    if (event.type==='resist') popup(layer,to,'defend','저항');
    if (event.type==='burst') popup(layer,to,'healing','폭발 · 스태미나 +1');
    if (event.type==='gear') {
      const line=game.querySelector('#battle-callout');
      if (line) line.textContent=D.relics[event.id].name+' 발동';
      sparkle(game.querySelector('[data-relic="'+event.id+'"]'));
    }
  }
  async function battleAction(operation,node) {
    if (locked || !r?.battle) return;
    const {hand:oldHand,turn:oldTurn}=r.battle;
    const previous=oldHand.slice();
    locked=true;
    aim=null;
    const output=operation();
    if (!output) {
      locked=false;
      render();
      return;
    }
    persist();
    game.classList.add('locked');
    hideTip();
    const effects=output.fx;
    try {
      if (speed!=='skip' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const factor=speed==='fast'?.48:1;
        if (node?.isConnected) {
          node.classList.add('playing');
          await pause(90*factor);
        }
        const layer=game.querySelector('#vfx');
        if (layer) for (const event of effects) {
          if (event.type==='move') {
            const line=game.querySelector('#battle-callout');
            if (line) line.textContent=event.name;
          }
          if (event.type==='turnBegin') {
            const line=game.querySelector('#battle-callout');
            if(line) line.textContent=event.turn+'턴 시작';
            await pause(205*factor);
          }
          animateImpact(event,layer,210*factor);
          if (['hit','dodge','bleed','bleedBurst','fixed'].includes(event.type)) await pause((event.ranged?165:105)*factor);
          if (event.type==='move') await pause(75*factor);
        }
        if (output.over) await pause(200*factor);
      }
    } finally {
      game.classList.remove('locked');
      locked=false;
      render();
      for(const id of new Set(effects.filter(f=>f.type==='gear').map(f=>f.id))) sparkle(game.querySelector('[data-relic="'+id+'"]'));
      for(const event of effects.filter(f=>f.type==='trait')) {
        const token=game.querySelector('[data-unit="'+event.to+'"] [data-enemy-trait="'+event.id+'"]');
        sparkle(token);
      }
      if (speed!=='skip') {
        const kept=r.battle?.turn===oldTurn ? previous : previous.filter(c=>C.card(c).traits.includes('retain'));
        deal(kept.map(c=>c.key));
        if (output.over) game.querySelector('.scene-inner')?.classList.add('scene-arrive');
      }
      live.textContent=r.battle?.log.at(-1) || (r.scene?.won===false?'전투 패배':'전투 승리');
    }
  }

  const cardSource=key=>game.querySelector('[data-hand][data-value="'+key+'"]');
  function queueCard(key,node=cardSource(key),uid=null) {
    const c=r.battle;
    const instance=c?.hand.find(c=>c.key===key);
    if (!instance) return;
    const unavailable=C.usable(c,instance);
    if (unavailable) { flash(unavailable); return; }
    const enemies=C.active(c);
    if (C.needsTarget(C.card(instance).effects)) {
      if (!uid && enemies.length===1) uid=enemies[0].uid;
      if (!uid) {
        aim=aim?.kind==='card'&&aim.value===key?null:{kind:'card',value:key};
        render();
        return;
      }
    }
    const choice=C.choose(c,instance);
    if (choice?.cards.length>1) {
      modalState={type:'combatChoice',key,uid};
      show({burn:'소멸할 손패 카드',toss:'버릴 손패 카드',recover:'회수할 버린 카드'}[choice.op],`<div class="card-grid">
        ${choice.cards.map(v=>cardHTML(v,{action:'combatChoice'})).join('')}</div>`,'wide');
      return;
    }
    battleAction(()=>C.play(r,key,uid,choice?.cards[0]?.key),node);
  }
  function clickTarget(uid) {
    if (aim?.kind==='card') queueCard(aim.value,cardSource(aim.value),uid);
    else if (aim?.kind==='item') {
      const index=aim.value;
      battleAction(()=>C.use(r,index,uid));
    } else {
      const unit=C.active(r.battle).find(u=>u.uid===uid);
      if (unit) {
        const data=C.enemyData(r.battle,unit.id), next=C.forecast(r)[uid]||C.intent(r.battle,unit);
        show(data.name,`<p>${safe(data.description)}</p><p><strong>${safe(next.name)}</strong></p><p>${safe(next.parts.join(' '))}</p>`);
      }
    }
  }
  function useItem(index) {
    if (r.screen!=='combat') {
      const d=D.items[r.items[index]];
      if (d) show(d.name,`<p>${d.description}</p><p class="dialog-copy">전투 중에 사용합니다.</p>`);
      return;
    }
    const item=D.items[r.items[index]],enemies=C.active(r.battle);
    if (!item) return;
    if (item.target&&enemies.length>1) {
      aim=aim?.kind==='item'&&aim.value===index?null:{kind:'item',value:index};
      render();
      return;
    }
    battleAction(()=>C.use(r,index,enemies[0]?.uid));
  }

  function handle(action,value,node) {
    if (locked) return;
    const n=Number(value);
    switch(action) {
      case 'close': close(); return;
      case 'select': close(); mode='select'; aim=null; render(); return;
      case 'pickCharacter': {
        if(!D.characters[value]) return;
        const seed=game.querySelector('#seed')?.value;
        selected=value;
        render();
        if(seed) game.querySelector('#seed').value=seed;
        game.querySelector('[data-action="pickCharacter"][aria-pressed="true"]')?.focus();
        return;
      }
      case 'home':
        close(); if (r?.test) r=R.load();
        mode='title'; aim=null; render(); return;
      case 'continue': if (r) { mode=null; render(); } return;
      case 'start':
        r=R.makeRun(document.querySelector('#seed').value,null,selected);
        mode=null; aim=null; commit(); return;
      case 'settings': settings(); return;
      case 'saveExport': exportSave(); return;
      case 'savePick': dialog.querySelector('#save-file')?.click(); return;
      case 'saveConfirm': {
        if(modalState?.type!=='importSave') return;
        const imported=modalState.imported;
        if(!R.save(imported)) { settings('브라우저에 저장하지 못했습니다.',true); return; }
        r=imported;
        aim=null;
        mode='title';
        saveError=false;
        modalState=null;
        render();
        settings('회차를 가져왔습니다. 타이틀의 이어하기에서 계속할 수 있습니다.');
        return;
      }
      case 'speed':
        speed=value; try { localStorage.setItem(settingsKey,speed); } catch {}
        settings(); return;
      case 'credits': credits(); return;
      case 'catalog': inspectDeck(true); return;
      case 'catalogOwner': if(D.characters[value]) inspectDeck(true,'all',value); return;
      case 'deck': inspectDeck(); return;
      case 'deckTag': if (modalState?.type==='deckList') inspectDeck(modalState.catalog,value,modalState.owner); return;
      case 'gear': gearBook(); return;
      case 'materials': materials(); return;
      case 'forge': materials(true); return;
      case 'forgeCraft': {
        const [mat,id]=value.split('/');
        if(R.forge(r,mat,id)) {
          close(); commit(D.relics[id].name+' 제작'); sparkle(game.querySelector('[data-relic="'+id+'"]'));
        }
        return;
      }
      case 'map': if (r.screen!=='map') show('루미아섬 경로',V.graph(r,true),'map-dialog'); return;
      case 'map-info': return;
      case 'log': show('전투 기록',`<ol class="combat-log">${r.battle.log.slice().reverse().map(s=>`<li>${safe(s)}</li>`).join('')}</ol>`); return;
      case 'pile': inspectPile(value); return;
      case 'node': if (R.go(r,value)) { aim=null; commit(); deal(); } return;
      case 'play': queueCard(n,node); return;
      case 'target': clickTarget(value); return;
      case 'item': useItem(n); return;
      case 'combatChoice':
        if (modalState?.type==='combatChoice') {
          const {key,uid}=modalState; close(); battleAction(()=>C.play(r,key,uid,n),cardSource(key));
        }
        return;
      case 'endTurn': battleAction(()=>C.end(r)); return;
      case 'rewardCard':
        if (!r.scene.cardDone && r.scene.cards.includes(value)) {
          R.addCard(r,value,!!r.scene.advance); r.scene.cardDone=true; r.stats.cards++; commit(D.cards[value].name+' 획득'); sparkle(game.querySelector('.reward-summary'));
        }
        return;
      case 'skipCard': r.scene.cardDone=true; commit(); return;
      case 'finishReward': if (r.scene.cardDone&&R.finishReward(r)) commit(); return;
      case 'bossGear':
        if(r.scene.cardDone&&!r.scene.chosenBoss&&r.scene.bossGear?.includes(value)) {r.scene.chosenBoss=value;gainGear(value);}
        return;
      case 'rewardGear':
        if (r.scene.relic===value) { r.scene.relic=null; gainGear(value); }
        return;
      case 'rewardItem': if (r.scene.item===value) openItem(value,'reward'); return;
      case 'buyCard': case 'buyGear': {
        const gear=action==='buyGear', offer=r.scene[gear?'relics':'cards'].find(o=>o.id===value);
        if (!offer || offer.sold || r.credits<offer.price) return;
        offer.sold=true; r.credits-=offer.price;
        if (gear) gainGear(value);
        else { R.addCard(r,value); r.stats.cards++; commit(D.cards[value].name+' 구매'); }
        return;
      }
      case 'buyItem': openItem(value,'shop'); return;
      case 'shopRemove': openDeckAction('remove','shop'); return;
      case 'restHeal': {
        if (r.scene.done) return;
        const old=r.hp;
        R.healRun(r,Math.floor(r.maxHp*D.balance.restHeal)); R.runHook(r,'rest');
        r.scene={done:true,message:'체력 '+(r.hp-old)+' 회복'}; commit(r.scene.message); return;
      }
      case 'restUpgrade': if (!r.scene.done) openDeckAction('upgrade','rest'); return;
      case 'deckPick': if (modalState?.type==='deckAction') openDeckAction(modalState.op,modalState.origin,n); return;
      case 'deckBack': if (modalState?.type==='deckAction') openDeckAction(modalState.op,modalState.origin); return;
      case 'deckConfirm': confirmDeck(); return;
      case 'supplyGear': if (!r.scene.taken&&r.scene.offers.includes(value)) { r.scene.taken=value; gainGear(value); } return;
      case 'chestOpen':
        if(!r.scene.opened) {r.scene.opened=true;commit('보급 상자 개봉');game.querySelector('.scene-choice')?.classList.add('chest-open');}
        return;
      case 'chestClaim': {
        const o=r.scene.opened&&!r.scene.taken&&r.scene.offers[n];
        if(o?.kind==='item') openItem(o.id,'chest');
        else if(R.claimChest(r,n)) {commit(V.chestLoot(o).name+' 획득');if(o.kind==='gear')sparkle(game.querySelector('[data-relic="'+o.id+'"]'));}
        return;
      }
      case 'eventChoice': if (R.chooseEvent(r,n)) { commit(); deal(); } return;
      case 'eventDeck': if (r.scene.pending?.type===value) openDeckAction(value,'event'); return;
      case 'eventCard': {
        const p=r.scene.pending;
        if (p?.type!=='card'||!p.cards.includes(value)) return;
        const added=R.addCard(r,value,p.up); r.stats.cards++; r.scene.pending=null;
        const msg=C.card(added).name+' 획득'; r.scene.result.push(msg); commit(msg); return;
      }
      case 'eventItem': if (r.scene.pending?.id===value) openItem(value,'event'); return;
      case 'replaceItem':
        if (modalState?.type==='replaceItem') openItem(modalState.id,modalState.origin,n);
        return;
      case 'leaveEvent':
        if (['upgrade','remove','transform'].includes(r.scene.pending?.type)) return;
        R.leave(r); commit(); return;
      case 'leave':
        if (r.screen==='rest'&&!r.scene.done) return;
        if (r.screen==='supply'&&r.campaign===2&&!r.scene.opened) return;
        R.leave(r); commit(); return;
      case 'lab': labView(); return;
      case 'labPreset': {
        const [deck,relics]=labPresets[value];
        lab.deck=deck.map(id=>({id,up:false})); lab.relics=relics.slice(); labView(); return;
      }
      case 'labAddCard': {
        if (lab.deck.length>=60) return;
        const id=dialog.querySelector('#lab-card').value; lab.deck.push({id,up:value==='plus'});
        labView(); dialog.querySelector('#lab-card').value=id; return;
      }
      case 'labRemoveCard': lab.deck.splice(n,1); labView(); return;
      case 'labAddGear': {
        const id=dialog.querySelector('#lab-gear').value;
        if (!lab.relics.includes(id)) lab.relics.push(id);
        labView(); dialog.querySelector('#lab-gear').value=id; return;
      }
      case 'labRemoveGear': lab.relics.splice(n,1); labView(); return;
      case 'labAddItem': if(lab.items.length<3) lab.items.push(dialog.querySelector('#lab-item').value); labView(); return;
      case 'labRemoveItem': lab.items.splice(n,1); labView(); return;
      case 'labStart':
        if (!lab.deck.length) return;
        if (r&&!r.test) persist();
        r=R.makeRun('훈련',structuredClone(lab));
        close(); aim=null; mode=null; render(); deal(); return;
    }
  }

  document.addEventListener('click',e=>{
    if(suppressClick&&e.detail>0) {suppressClick=false;e.preventDefault();return;}
    const b=e.target.closest('[data-action]')||e.target.closest('.hand-slot')?.firstElementChild;
    if (!b || b.disabled || b.getAttribute('aria-disabled')==='true') return;
    handle(b.dataset.action,b.dataset.value,b);
  });
  dialog.addEventListener('change',e=>{
    if(e.target.id==='lab-enemy') lab.encounter=e.target.value;
    if(e.target.id==='save-file') inspectImport(e.target);
  });
  document.addEventListener('keydown',e=>{
    if (e.repeat||e.altKey||e.ctrlKey||e.metaKey||lockInput()||e.target.matches('input,select,textarea')) return;
    if (mode||r.screen!=='combat') return;
    if (e.code==='Escape'&&(aim||drag)) { e.preventDefault(); cancelAim(); }
    if (e.code==='Space' && (!e.target.closest('button')||e.target===document.activeElement&&e.target.matches('[data-hand],[data-target]'))) {
      e.preventDefault(); handle('endTurn');
    }
    if (/^[0-9]$/.test(e.key)) {
      const index=(Number(e.key)+9)%10, v=r.battle.hand[index];
      if (v) { e.preventDefault(); queueCard(v.key); }
    }
  });
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0) return;
    suppressClick=false;
    const node=e.target.closest('[data-hand]')||e.target.closest('.hand-slot')?.firstElementChild;
    if(!node||node.classList.contains('unusable')||lockInput()||!r?.battle) return;
    const key=Number(node.dataset.value),instance=r.battle.hand.find(v=>v.key===key);
    if(!instance) return;
    const v=C.card(instance);
    const zone=C.needsTarget(v.effects)?'enemy':v.type==='attack'||v.type==='power'?'arena':'self';
    drag={node,key,zone,pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false,hover:null};
  });
  function validDrop(e) {
    const hit=document.elementFromPoint(e.clientX,e.clientY);
    if(!hit) return null;
    if(drag.zone==='arena') return hit.closest('.arena');
    return hit.closest('.fighter.'+(drag.zone==='enemy'?'enemy':'player'));
  }
  document.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pointer||lockInput()) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active) {
      if(Math.hypot(dx,dy)<7) return;
      drag.active=true;
      drag.node.setPointerCapture(e.pointerId);
      hideTip();
      game.classList.add('dragging','drag-'+drag.zone);
      drag.node.classList.add('dragged-card');
      drag.line=document.createElement('span');
      drag.line.className='cast-link';
      drag.line.setAttribute('aria-hidden','true');
      game.append(drag.line);
      drag.ghost=drag.node.cloneNode(true);
      drag.ghost.className+=' cast-card';
      drag.ghost.removeAttribute('data-action');
      drag.ghost.setAttribute('aria-hidden','true');
      drag.ghost.tabIndex=-1;
      game.append(drag.ghost);
    }
    const drop=validDrop(e),uid=drop?.dataset.unit;
    if(drop!==drag.hover) {
      drag.hover?.classList.remove('drop-hot');
      drop?.classList.add('drop-hot');
      drag.hover=drop;
      previewTarget(drag.zone==='enemy'?uid:undefined);
    }
    Object.assign(drag.line.style,{left:drag.x+'px',top:drag.y+'px',width:Math.hypot(dx,dy)+'px',rotate:Math.atan2(dy,dx)+'rad'});
    Object.assign(drag.ghost.style,{left:Math.min(innerWidth-65,Math.max(65,e.clientX))+'px',top:Math.min(innerHeight-50,e.clientY+14)+'px'});
    drag.line.classList.toggle('valid',!!drop);
  });
  document.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.pointer) return;
    const {key,node,active,zone}=drag;
    const drop=active&&validDrop(e);
    resetDrag();
    if(!active) return;
    suppressClick=true;
    const uid=zone==='enemy'?drop?.dataset.unit:undefined;
    if(drop) queueCard(key,node,uid);
    else {aim=null;render();}
  });
  function resetDrag() {
    drag?.line?.remove();
    drag?.ghost?.remove();
    drag?.hover?.classList.remove('drop-hot');
    drag?.node.classList.remove('dragged-card');
    if(drag?.node.hasPointerCapture(drag.pointer)) drag.node.releasePointerCapture(drag.pointer);
    drag=null;
    game.classList.remove('dragging','drag-enemy','drag-self','drag-arena');
  }
  function cancelAim() {
    if(drag?.active) suppressClick=true;
    resetDrag();
    aim=null;
    render();
  }
  document.addEventListener('pointercancel',()=>{if(drag) cancelAim();});
  document.addEventListener('contextmenu',e=>{
    if(!drag&&!aim) return;
    e.preventDefault();cancelAim();
  });
  game.addEventListener('pointerover',e=>{
    const target=e.target.closest('[data-target]');
    if (!drag?.active&&target&&!target.contains(e.relatedTarget)) previewTarget(target.dataset.target);
  });
  game.addEventListener('pointerout',e=>{
    const target=e.target.closest('[data-target]');
    if (!drag?.active&&target&&!target.contains(e.relatedTarget)) previewTarget();
  });
  game.addEventListener('focusin',e=>{
    if (e.target.dataset.target) previewTarget(e.target.dataset.target);
  });
  game.addEventListener('focusout',e=>{ if(e.target.dataset.target) previewTarget(); });
  function inspectRoute(node,enabled) {
    const graph=node.closest('.graph');
    const summary=graph.querySelector('[data-route-summary]');
    const root=r.map.flat().find(n=>n.id===node.dataset.node);
    if(!root) return;
    const links=graph.querySelectorAll('.map-links path');
    if(!enabled) {
      links.forEach(path=>path.classList.remove('route-hint'));
      summary.textContent=summary.dataset.base||summary.textContent;
      return;
    }
    summary.dataset.base??=summary.textContent;
    const modes=r.map[root.step]?.filter(n=>root.links.includes(n.id)).map(n=>R.kinds[n.kind][0])||[];
    links.forEach(path=>path.classList.toggle('route-hint',path.dataset.from===root.id||root.links.includes(path.dataset.from)));
    if(modes.length) summary.textContent='다음 연결 · '+[...new Set(modes)].join(' / ');
  }
  document.addEventListener('pointerover',e=>{
    const node=e.target.closest('.map-node');
    if(node&&!node.contains(e.relatedTarget)) inspectRoute(node,true);
  });
  document.addEventListener('pointerout',e=>{
    const node=e.target.closest('.map-node');
    if(node&&!node.contains(e.relatedTarget)) inspectRoute(node,false);
  });
  document.addEventListener('focusin',e=>{
    if(e.target.matches('.map-node:focus-visible')) inspectRoute(e.target,true);
  });
  document.addEventListener('focusout',e=>{
    if(e.target.matches('.map-node')) inspectRoute(e.target,false);
  });

  function hideTip() {
    tooltip.hidden=true;
    tipAnchor=null;
  }
  function showTip(anchor) {
    if (locked || drag?.active || !anchor?.isConnected || anchor===tipAnchor) return;
    const [title,...lines]=anchor.dataset.tip.split('\n');
    if (lines.every(line=>!line)) {
      tooltip.innerHTML=''; tooltip.textContent=title;
    } else {
      const marks=anchor.dataset.effectMarks?.split(' ').map(key=>icon(key)).join('');
      tooltip.innerHTML=`<strong>${safe(title)}${marks?`<span class="tip-effect-marks">${marks}</span>`:''}</strong>${lines.map((s,i)=>s?`<div>${safe(s)}</div>`:i<lines.length-1?'<span class="tip-gap"></span>':'').join('')}`;
    }
    (dialog.open?dialog:document.body).append(tooltip);
    tipAnchor=anchor;
    tooltip.hidden=false;
    const a=anchor.getBoundingClientRect(),h=tooltip.offsetHeight,w=tooltip.offsetWidth,gap=8;
    const canAbove=a.top>=h+gap, canBelow=innerHeight-a.bottom>=h+gap;
    const preferAbove=anchor.matches('.card,.map-node,.status');
    const above=canAbove&&(preferAbove||!canBelow);
    const isActor=anchor.matches('.actor');
    const nearSide=(isActor||anchor.closest('.hand .card')&&!canAbove) && (a.right+w+gap+16<innerWidth||a.left-w-gap>16);
    const x=nearSide ? (a.right+w+gap+16<innerWidth?a.right+gap:a.left-w-gap) : a.left+(a.width-w)/2;
    const y=nearSide ? (isActor?a.top+a.height*.28:a.top-18) : above ? a.top-h-gap : a.bottom+gap;
    tooltip.style.left=Math.max(gap,Math.min(innerWidth-w-gap,x))+'px';
    tooltip.style.top=Math.max(gap,Math.min(innerHeight-h-gap,y))+'px';
  }
  document.addEventListener('pointerover',e=>{
    const el=e.target.closest?.('[data-tip]');
    if(el) showTip(el);
    const card=e.target.closest?.('.hand-slot')?.firstElementChild;
    if(card?.classList.contains('unusable')) showTip(card);
  });
  document.addEventListener('pointerout',e=>{ if(tipAnchor?.contains(e.target)&&!tipAnchor.contains(e.relatedTarget)) hideTip(); });
  game.addEventListener('pointerout',e=>{
    const slot=e.target.closest?.('.hand-slot');
    if(slot?.contains(tipAnchor)&&!slot.contains(e.relatedTarget)) hideTip();
  });
  document.addEventListener('focusin',e=>{ if (e.target.matches('[data-tip]')&&e.target.matches(':focus-visible')) showTip(e.target); });
  document.addEventListener('focusout',e=>{ if (tipAnchor===e.target) hideTip(); });
  window.addEventListener('resize',()=>{hideTip();layoutHand();});
  window.addEventListener('scroll',hideTip,true);
  render();
})();

