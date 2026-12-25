let pulsePage='current';
const pulseFormat=n=>n==null?'—':LosI18n.formatNumber(n,{maximumFractionDigits:1});
function meterResult(result){
 if(result==='Отступление')return LosI18n.t('loot.ui.retreat');
 if(result==='Победа')return LosI18n.t('loot.ui.win');
 if(result==='Противник скрылся')return LosI18n.t('meter.ui.escaped');
 return offlineReasonText(result);
}
function pulseReport(){
 const data=G.battleReport(s);
 if(!data.current&&pulsePage==='current')pulsePage='last';
 const d=data[pulsePage],series=pulsePage==='series';
 const tabs='<div class="pulse-tabs">'+[['current',LosI18n.t('meter.ui.current')],['last',LosI18n.t('meter.ui.last')],['series',LosI18n.t('meter.ui.series')]].map(([key,title])=>btn(title,'pulsePage:'+key,!data[key],pulsePage===key?'selected':'')).join('')+'</div>';
 if(!d)return tabs+'<p>'+uiLabel("Пока нет завершённых боёв.")+'</p>';
 const pct=(n,total)=>total?pulseFormat(100*n/total)+'%':'—';
 const stat=(key,value)=>'<div><small>'+esc(key)+'</small><b>'+esc(String(value))+'</b></div>';
 const wbIndex=(d.result==='Испытание завершено'||pulsePage==='current'&&s.fight?.worldBoss)?wbNames.findIndex(a=>a[2]===d.id):-1;
 const title=series?LosI18n.t('meter.ui.seriesWins',{wins:d.wins,total:d.battles}):(wbIndex>=0?wbName(wbIndex):d.id==='arena'?LosI18n.t('modal.title.arena'):G.enemies.some(e=>e.id===d.id)?displayName('enemy',d.id):LosI18n.t('battle.ui.fight'))+' · '+(d.result?meterResult(d.result):LosI18n.t('meter.ui.inCombat'));
 const rows=[[LosI18n.t('meter.ui.hero'),d.hero],[LosI18n.t('meter.ui.pet1'),d.pet],[LosI18n.t('meter.ui.pet2'),d.pet2]];
 const list=arr=>'<div class="pulse-ledger">'+arr.map(([k,n])=>'<div><span>'+esc(k)+'</span><b>'+pulseFormat(n)+'</b><small>'+pct(n,d.total)+'</small></div>').join('')+'</div>';
 let html=tabs+'<h3>'+esc(title)+'</h3><div class="pulse-grid">'+stat(LosI18n.t('meter.ui.dps'),pulseFormat(d.dps))+stat(LosI18n.t('meter.ui.time'),pulseFormat(d.seconds)+LosI18n.t('ui.fragment.7'))+stat(LosI18n.t('meter.ui.damage'),pulseFormat(d.total))+'</div>'+list(rows);
 if(d.lossCause){
  const tip=d.lossCause==='heavy'?pmText('Добил тяжёлый удар. Сохрани прерывание до замаха или заранее поставь щит.','A heavy blow finished you. Save an interrupt for the wind-up or shield early.'):
   d.lossCause==='dry'?pmText('К концу боя не хватало MP на щит. Проверь расход автонавыков и восстановление маны.','You ended below the shield MP cost. Review auto-cast costs and mana recovery.'):
   pmText('Не хватило защиты от входящего урона. Проверь защиту и уклонение. Попробуй защитного питомца.','Incoming damage overwhelmed your defences. Check defence and evasion, or try a guard pet.');
  html+='<p class="loss-tip">'+esc(tip)+'</p>';
 }
 if(series)return html+'<p>'+uiLabel("Завершённые автобои за сеанс с последнего сброса.")+'</p>'+btn(LosI18n.t('meter.ui.reset'),'pulsePage:reset',false,'full');
 const label=k=>k.startsWith('petcast@')?'I · '+displayName('petSkill',k.slice(8)):k.startsWith('special@')?LosI18n.t('meter.ui.specialSlot',{slot:k.endsWith('2')?'II':'I'}):Object.hasOwn(G.skills,k)?displaySkillName(s,k):['petcast','support','special','signature','bleed'].includes(k)?LosI18n.t('meter.ui.source.'+k):k;
 return html+'<div class="pulse-grid">'+stat(LosI18n.t('meter.ui.peak'),pulseFormat(d.peak))+stat(LosI18n.t('meter.ui.maxCrit'),pulseFormat(d.maxCrit))+stat(LosI18n.t('meter.ui.crits'),pct(d.crits,d.hits))+stat(LosI18n.t('meter.ui.hits'),pct(d.hits,d.hits+d.misses))+stat(LosI18n.t('meter.ui.miss'),d.misses)+stat(LosI18n.t('meter.ui.received'),pulseFormat(d.received))+stat(LosI18n.t('meter.ui.heal'),pulseFormat(d.healed))+stat(LosI18n.t('meter.ui.shields'),pulseFormat(d.absorbed))+stat(LosI18n.t('meter.ui.dot'),pulseFormat(d.dot))+'</div><h3>'+uiLabel("Источники урона")+'</h3>'+list([[LosI18n.t('meter.ui.basic'),d.ordinary],...Object.entries(d.skills).map(([k,n])=>[label(k),n])].sort((a,b)=>b[1]-a[1]))+'<small>'+LosI18n.t('ui.fragment.92')+''+(d.offset?LosI18n.t('meter.ui.sinceResume'):'')+'</small>';
}
