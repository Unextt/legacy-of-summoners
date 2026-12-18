// rules
// The schema contains no references to live player state. Values use percentage points.
const ArtifactRules=(()=>{
 const families={attack:'Атака',defense:'Защита',magic:'Магия',pet:'Призыв'};
 const slots=['weapon','armor','head','feet','ring','belt'];
 const records=[
  ['crit','Шанс крита','п.п.','attack','0245',3.6,4,'stats.crit'],
  ['critMult','Критический урон','п.п.','attack','0124',8,10,'stats.critMult'],
  ['leech','Вампиризм','%','attack','01345',.68,2.4,'growthLife'],
  ['hpPct','Макс. HP','%','defense','12345',1.6,6,'maxHp'],
  ['mpPct','Макс. MP','%','magic','012345',2.4,9,'maxMp'],
  ['accuracy','Точность','п.п.','attack','0234',1.1,5,'combatTraits'],
  ['evasion','Уклонение','п.п.','defense','12345',.65,3,'combatTraits'],
  ['attackSpeed','Скорость атаки','%','attack','0345',1.3,5,'combatTraits'],
  ['castSpeed','Скорость чар','%','magic','012345',1.8,6,'combatTraits'],
  ['petPct','Урон питомцев','%','pet','012345',2.2,8,'petPower'],
  ['regen','Восстановление MP','%','magic','12345',3,10,'growthRegenRates'],
  ['heal','Лечение навыками','%','defense','012345',1.6,5,'growthOwnHeal']
 ];
 // Focused builds keep gaining after the old artifact limit, at half rate
 // until the new artifact-only hard limit. Combat-wide limits still apply.
 const directStats=new Set(['crit','critMult','attackSpeed','castSpeed']);
 const focusedCaps={hpPct:9,mpPct:13,accuracy:8,evasion:5,petPct:14,heal:7};
 const stats=Object.fromEntries(records.map(([id,name,unit,family,allowed,max,softCap,apply])=>[id,{id,name,unit,family,slots:[...allowed].map(i=>slots[i]),max,softCap:directStats.has(id)?null:softCap,cap:directStats.has(id)?null:focusedCaps[id]??softCap,apply,level:1,minRoll:60,maxRoll:100,group:id,source:['model','line','set'],stack:'sum'}]));
 const sets={
  hunter:['Кровавый охотник','leech',1.25,'critMult',11],
  bastion:['Несокрушимый','hpPct',4.5,'heal',7],
  moonlit:['Пожиратель душ','mpPct',7,'castSpeed',12],
  packlord:['Владыка зверей','petPct',6,'hpPct',5],
  veil:['Танцующий с тенью','evasion',2.5,'attackSpeed',11],
  reaper:['Вестник смерти','crit',4.5,'critMult',14]
 };
 const catalog=Object.fromEntries(Object.entries(sets).map(([id,[name,a,x,b,y]])=>[id,{id,name,tiers:[{count:2,stat:a,value:x},{count:4,stat:b,value:y}]}]));
 const pools=Object.fromEntries(slots.map(slot=>[slot,Object.keys(stats).filter(k=>stats[k].slots.includes(slot))]));
 const profiles={
  weapon:['critMult','attackSpeed','castSpeed','petPct','leech','accuracy'],
  armor:['hpPct','evasion','mpPct','heal','critMult','petPct'],
  head:['accuracy','mpPct','castSpeed','crit','regen','hpPct'],
  feet:['attackSpeed','evasion','castSpeed','hpPct','leech','accuracy'],
  ring:['crit','leech','mpPct','petPct','critMult','castSpeed'],
  belt:['hpPct','regen','petPct','evasion','heal','mpPct']
 };
 const round=x=>Math.round(x*100)/100;
 // R1.4: rarity no longer reduces an already earned line. The first
 // saved line is the forge's focus; line order, rolls and drop RNG are unchanged.
 // A Fate item already has a unique combat effect: its random rolls use half the standard budget.
 // Keep ordinary equipment, saved 60..100 quality and sharpening investment unchanged.
 const amount=(g,key,q,roll,primary=false)=>round(stats[key].max*(.25+.75*g.rank/7)*(1.72+.12*Math.max(0,q-1))*(primary?1.35:1)*(g.fate?.50:1)*roll/100);
 const signatureMax={crit:1.25,critMult:3.3};
 const signature=g=>g.art32?round((signatureMax[g.profile]??stats[g.profile].max)*(.32+.68*g.rank/7)*(g.family?.85:1.55)):0;
 function addModels(gear){
  const anchors=Object.entries(gear).filter(([id,g])=>id!=='twig'&&!g.dropOnly);
  const levels=[1,6,10,15,20,25,30,35,40,45,50,55,60,65,70,75,79,80,85,90,95,100,105,110,115,120,128,135,140,150];
  const names={weapon:['Клинок','Меч','Клинок','Сабля','Секира','Жезл','Посох','Серп'],armor:['Доспех','Кираса','Латы','Панцирь','Броня'],head:['Капюшон','Клобук','Шлем','Венец','Шлем','Шлем','Корона','Забрало','Капюшон','Венец'],feet:['Сапоги','Ботфорты','Сабатоны','Башмаки','Поножи'],ring:['Перстень','Кольцо','Печать','Перстень','Кольцо'],belt:['Ремень','Пояс','Кушак','Пояс','Ремень']};
  const titles=[
   'пилигрима|дозорного|полуночи|пепла|звездопада|ордена|заката|белого пера|оккультиста|следопыта',
   'изгнанника|зимней охоты|ледяной стражи|пожара|затмения|капитана|алой печати|рассвета|чародея|рощи',
   'чащи|вепря|грозового перевала|ворона|бездонной ночи|солнечного диска|кровавой клятвы|ветерана|тумана|небосклона',
   'разведчика|медной крепости|северной звезды|седого ветра|забвения|дальнего бастиона|раскола|серафима|архонта|короны',
   'прилива|зенита|багряной зари|стужи|змея|чёрной луны|каменного стража|метели|белого волка|углей',
   'мирового древа|первого огня|созвездий|вечного пламени|пустоты|небесного трона|чёрного солнца|золотого крыла|времени|бессмертия'
  ].map(row=>row.split('|'));
  const lengths={weapon:47,armor:60,head:60,feet:60,ring:30,belt:30};
  for(const slot of slots){
   let i=0;
   for(let atlas=1;atlas<=6;atlas++){
    const count=slot==='weapon'?(atlas===5?7:8):lengths[slot]/6;
    for(let j=0;j<count;j++,i++){
     const art32='loot32_a0'+atlas+'_'+slot+'_'+String(j+1).padStart(2,'0');
     const idx=Math.floor(i*30/lengths[slot]),lv=levels[idx];
     const bases=anchors.filter(([,a])=>a.slot===slot&&a.lv<=lv).sort((a,b)=>b[1].lv-a[1].lv||b[1].price-a[1].price);
     const [baseModel,base]=bases[0],stat=base.atk?'atk':base.def?'def':'hp';
     const profile=profiles[slot][(i+atlas+slots.indexOf(slot))%6];
     const family=lv<20||(i+slots.indexOf(slot))%5===1?null:Object.keys(sets)[(idx+Math.floor(idx/6))%6];
     const step=Math.min(1,(lv-base.lv)/15);
     const scale=(lv<20?1:.972)+step*.052+(profile==='hpPct'||profile==='critMult'?.012:0);
     const title=slot==='head'&&j<2&&atlas===5?'Капюшон':slot==='head'&&j===8&&atlas===5?'Личина':slot==='weapon'&&atlas===5?['Клинок','Кинжал','Меч','Клеймор','Сабля','Молот','Жезл'][j]:names[slot][j%names[slot].length];
     const name=title+' '+titles[atlas-1][j];
     gear['art_'+art32.slice(7)]={art32,baseModel,profile,family,name,slot,lv,rank:base.rank,price:Math.round(base.price*(1+step*.18)),[stat]:Math.max(1,Math.round(base[stat]*scale))};
    }
   }
  }
 }
 return {stats,families,catalog,pools,amount,signature,round,addModels};
})();
export { ArtifactRules };
