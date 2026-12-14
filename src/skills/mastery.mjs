// rules
const PM=(function makeMastery(){
 const paths={mage:[["reservoir","Резерв маны","mp",1],["focus","Концентрация","castSpeed",1]],warrior:[["constitution","Закалка","hp",1],["precision","Владение оружием","accuracy",1]],summoner:[["bond","Связь с питомцем","pet",1],["vitality","Стойкость призывателя","hp",1]]};
 const specs={chaos:["Сила хаоса","atk",1],oracle:["Источник маны","mp",1],pyro:["Пламенный ритм","castSpeed",1],frostseer:["Ледяное спокойствие","castSpeed",1],bloodsage:["Крепость крови","hp",1],guardian:["Несокрушимость","hp",1],ravager:["Боевой ритм","attackSpeed",1],assassin:["Точный клинок","accuracy",1],templar:["Священная броня","hp",1],ranger:["Безошибочный выстрел","accuracy",1],beast:["Звериная мощь","pet",1],spirit:["Живая душа","hp",1],dragonmaster:["Драконья связь","pet",1],wardenpet:["Защита стаи","hp",1],soulbinder:["Резерв душ","mp",1]};
 const catalog={};for(const [path,list] of Object.entries(paths))list.forEach(([id,name,stat,per],i)=>{catalog["path_"+path+"_"+id]={path,name,stat,per,lv:i?35:20,job:i?20:10,cost:[120,240,480]};});
 for(const [spec,[name,stat,per]] of Object.entries(specs))catalog["spec_"+spec]={spec,name,stat,per,lv:65,job:10,cost:[200,400,800]};
 // LEGEND.1: separate rank track, no change to legacy three-rank passives.
 for(const [spec,[name,stat]] of Object.entries(specs))catalog['legend_'+spec]={spec,name:'Мастерство специализации',stat,per:.1,lv:50,job:50,legend:true,cost:Array.from({length:100},(_,i)=>550+i*10)};
 const limit=(s,d)=>d.legend?Math.max(0,Math.min(100,s.lv-50)):d.cost.length;
 const belongs=(s,d)=>!!d&&s.lv>=d.lv&&(!d.path||s.path===d.path)&&(!d.spec||s.spec===d.spec);
 const clean=(s,raw)=>{const a={};if(!raw||typeof raw!=="object"||Array.isArray(raw))return a;for(const [k,d] of Object.entries(catalog))if(Object.hasOwn(raw,k)&&belongs(s,d)&&Number.isInteger(raw[k])&&raw[k]>=1&&raw[k]<=limit(s,d))a[k]=raw[k];return a;};
 const effects=s=>{const out={hp:0,mp:0,atk:0,pet:0,accuracy:0,evasion:0,attackSpeed:0,castSpeed:0};for(const [k,n] of Object.entries(clean(s,s.professionMastery)))out[catalog[k].stat]+=n*catalog[k].per;return out;};
 const quote=(s,k)=>{if(!Object.hasOwn(catalog,k))return null;const d=catalog[k],rank=clean(s,s.professionMastery)[k]||0,cost=d.cost[rank]??null,job=Math.min(d.job,s.legacyProgress?10:50),eligible=belongs(s,d)&&(!!d.path&&!!s.spec||s.jlv>=job);const cap=limit(s,d);return {rank,cost,eligible,cap,can:eligible&&rank<cap&&cost!==null&&!s.fight&&!s.run&&Number.isSafeInteger(s.jp)&&s.jp>=cost};};
 const train=(s,k)=>{const q=quote(s,k);if(!q?.can)return false;const a=clean(s,s.professionMastery);a[k]=q.rank+1;s.jp-=q.cost;s.professionMastery=a;return true;};
 return {catalog,clean,effects,quote,train};
})();
export { PM };
