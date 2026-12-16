let pulsePage='current';
const pulseNumbers=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const pulseFormat=n=>n==null?'—':pulseNumbers.format(n);
function pulseReport(){
 const data=G.battleReport(s);
 if(!data.current&&pulsePage==='current')pulsePage='last';
 const d=data[pulsePage],series=pulsePage==='series';
 const tabs='<div class="pulse-tabs">'+[['current','Сейчас'],['last','Последний'],['series','Серия']].map(([key,title])=>btn(title,'pulsePage:'+key,!data[key],pulsePage===key?'selected':'')).join('')+'</div>';
 if(!d)return tabs+'<p>'+uiLabel("Пока нет завершённых боёв.")+'</p>';
 const pct=(n,total)=>total?pulseFormat(100*n/total)+'%':'—';
 const stat=(key,value)=>'<div><small>'+esc(key)+'</small><b>'+esc(String(value))+'</b></div>';
 const title=series?'Автоохота · побед '+d.wins+' из '+d.battles:(d.id==='arena'?'Арена':G.enemies.some(e=>e.id===d.id)?displayName('enemy',d.id):'Бой')+' · '+(d.result||'В бою');
 const rows=[['Герой',d.hero],['Питомец I',d.pet],['Питомец II',d.pet2]];
 const list=arr=>'<div class="pulse-ledger">'+arr.map(([k,n])=>'<div><span>'+esc(k)+'</span><b>'+pulseFormat(n)+'</b><small>'+pct(n,d.total)+'</small></div>').join('')+'</div>';
 let html=tabs+'<h3>'+esc(title)+'</h3><div class="pulse-grid">'+stat('Средний DPS',pulseFormat(d.dps))+stat('Время',pulseFormat(d.seconds)+' с')+stat('Урон',pulseFormat(d.total))+'</div>'+list(rows);
 if(series)return html+'<p>'+uiLabel("Завершённые автобои за сеанс с последнего сброса.")+'</p>'+btn('Сбросить серию','pulsePage:reset',false,'full');
 const label=k=>k.startsWith('petcast@')?'I · '+G.petRules[k.slice(8)].skill:k.startsWith('special@')?'Особый навык · '+(k.endsWith('2')?'II':'I'):Object.hasOwn(G.skills,k)?G.racialSkill(s,k).name:({petcast:'Питомец I · навык',support:'Питомец II · поддержка',special:'Особые навыки питомцев',signature:'Карта босса',bleed:'Кровотечение'})[k]||k;
 return html+'<div class="pulse-grid">'+stat('Пик за 3 с',pulseFormat(d.peak))+stat('Макс. крит',pulseFormat(d.maxCrit))+stat('Криты',pct(d.crits,d.hits))+stat('Попадания',pct(d.hits,d.hits+d.misses))+stat('Промахи',d.misses)+stat('Входящий',pulseFormat(d.received))+stat('Лечение',pulseFormat(d.healed))+stat('Щиты',pulseFormat(d.absorbed))+stat('Периодич.',pulseFormat(d.dot))+'</div><h3>'+uiLabel("Источники урона")+'</h3>'+list([['Обычные атаки',d.ordinary],...Object.entries(d.skills).map(([k,n])=>[label(k),n])].sort((a,b)=>b[1]-a[1]))+'<small>Только снятые HP. Периодический урон входит в урон навыков. Точность и криты учитывают прямые атаки всей группы. Лечение включает регенерацию.'+(d.offset?' Учёт с момента возврата.':'')+'</small>';
}
