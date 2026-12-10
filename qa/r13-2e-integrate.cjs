'use strict';
function integrate(html,api){
const one=(s,a,z)=>{if(s.split(a).length!==2)throw Error('anchor: '+a.slice(0,100));return s.replace(a,()=>z)};
const desc={
wolf:["Наносит удар и вызывает кровотечение на 4 с.","Наносит удар и вызывает кровотечение на 4 с."],
skel:["Создаёт щит на 5 с, когда здоровье героя ниже 70%.","Создаёт щит на 5 с."],
fairy:["Восстанавливает здоровье героя, если оно ниже 70%.","Восстанавливает здоровье героя."],
mistlynx:["Удар и кровотечение на 4 с. Шанс попадания героя повышается на 8 процентных пунктов на 4 с.","Удар и кровотечение на 4 с. Шанс попадания героя повышается на 8 процентных пунктов на 4 с. Не сокращает действующее кровотечение."],
ironboar:["При здоровье ниже 70% создаёт щит на 5 с. Резерв в 10% прочности щита поглощает до 35% оставшегося урона обычных врагов.","Создаёт щит на 5 с. Резерв в 10% прочности щита поглощает до 35% оставшегося урона обычных врагов. Не действует вместе с ослаблением врага."],
iceowl:["При здоровье ниже 70% лечит героя и замедляет обычные атаки врага на 15% на 3 с.","Лечит героя и замедляет обычные атаки врага на 15% на 3 с. Не влияет на тяжёлые атаки босса и не складывается с ослаблением."],
starbat:["Удар и кровотечение на 4 с. На 4 с: магам +8 процентных пунктов скорости колдовства, остальным +4 пункта к шансу попадания.","Удар и кровотечение на 4 с. На 4 с: магам +8 процентных пунктов скорости колдовства, остальным +4 пункта к шансу попадания. Действуют пределы характеристик."],
griffin:["Наносит удар и вызывает кровотечение на 4 с.","Мощный мгновенный удар вместо собственного кровотечения. Не сбрасывает кровотечение героя."],
titan:["При здоровье ниже 70% создаёт щит на 5 с.","Создаёт щит на 5 с. Если босс готовит тяжёлую атаку, щит на 10% прочнее. Не прерывает атаку."],
seraph:["Восстанавливает здоровье героя, если оно ниже 70%.","Лечит героя. Если босс готовит тяжёлую атаку, остаток лечения сохраняется на 3,25 с и может восстановить здоровье после удара."],
cerberus:["Наносит удар и вызывает кровотечение на 4 с.","Три попадания за 0,5 с (50/30/20% урона), один критический бросок на серию. Кровотечение на 2 с; не сокращает действующее."],
wyrm:["Наносит удар и вызывает кровотечение на 4 с.","Мощный одиночный удар вместо собственного кровотечения. Перезарядка 9 с."]
};
const registry=Object.fromEntries(api.registry.map(e=>[e.id,{name:e.skill,autoCd:e.autoCd,manualCd:e.manualCd,auto:desc[e.id][0],manual:desc[e.id][1]}]));
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];const original=scripts[0][1];let core=api.patch(original).replaceAll(' [QA]','');
const nameAnchor="function combatTraits(s){";
core=one(core,nameAnchor,"const individualPetSkills="+JSON.stringify(registry)+";\nfor(const [id,v] of Object.entries(individualPetSkills))petRules[id].skill=v.name;\n"+nameAnchor);
core=one(core,'return {PM,combatTraits','return {individualPetSkills,PM,combatTraits');
let ui=scripts[2][1];
ui=one(ui,"const G=Game,KEY='legacy-summoners-v1';","const G=Game,KEY='legacy-summoners-v1';\nconst petIndividual=G.individualPetSkills;\nfunction petIndividualCd(id,mode){const v=petIndividual[id];return mode==='auto'?v.autoCd:v.manualCd;}\nfunction petIndividualCdText(id){const v=petIndividual[id];return v.autoCd===v.manualCd?v.autoCd+' с':v.autoCd+' с (авто) / '+v.manualCd+' с (ручной)';}\nfunction petIndividualText(id){const v=petIndividual[id];return v.auto===v.manual?v.auto:'Авто: '+v.auto+' Ручной: '+v.manual;}\n");
ui=one(ui,"+' урона за тик.'","+' урона за каждую секунду кровотечения.'");
ui=one(ui,"+' HP на 5 с. Обновляет, но не суммирует щит.'","+' ед. прочности на 5 с. Обновляет, но не суммирует щит.'");
ui=one(ui,"+' HP, не выше максимума.'","+' здоровья, не выше максимума.'");
ui=one(ui,"return {rule,raw,effect};}","return {rule,raw,effect:petIndividualText(species)+' Исходный эффект (авто): '+effect};}");
ui=one(ui,"infoRow('Перезарядка',r.cd+' с')","infoRow('Перезарядка',petIndividualCdText(G.petSpecies(s,id)))");
ui=one(ui,"skill:r.skill,cd:r.cd,effect:skill.effect","skill:r.skill,cd:r.cd,cdText:petIndividualCdText(species),effect:skill.effect");
ui=one(ui,"infoRow('Откат навыка',v.cd+' с')","infoRow('Перезарядка',v.cdText)");
ui=one(ui,"row('Откат',v=>v.cd+' с')","row('Перезарядка',v=>v.cdText)");
ui=one(ui,"bond:'Усиление питомца'}[k]","bond:'Усиление питомца',r13Accuracy:'Точность',r13Iron:'Защитный резерв',r13Frost:'Замедление',r13Cast:'Звёздный импульс',r13Bless:'Резерв лечения'}[k]");
ui=one(ui,"btn(r.skill+(f.petCd?' · '+G.ceilTime(f.petCd)+'с':''),'petcast',f.petCd>0)","btn(r.skill+' · '+(f.petCd?G.ceilTime(f.petCd):petIndividualCd(G.petSpecies(s,s.activePet),s.petMode))+'с'+(f.petCd?'':' · готов'),'petcast',f.petCd>0)");
ui=one(ui,"+'</div></div>':'<small class=\"battle-no-pet\">Без питомца</small>')","+'</div><small class=\"pet-skill-hint\">'+esc(petIndividual[G.petSpecies(s,s.activePet)][s.petMode==='auto'?'auto':'manual'])+'</small></div>':'<small class=\"battle-no-pet\">Без питомца</small>')");
let out=one(html,"<script>"+original+"</script>","<script>"+core+"</script>");out=one(out,"<script>"+scripts[2][1]+"</script>","<script>"+ui+"</script>");
out=one(out,"</head>","<style>.pet-skill-hint{display:block;font-size:.73rem;line-height:1.35;overflow-wrap:anywhere;margin-top:4px;color:var(--muted,#bcb7b0)}.pet-tools .grid button{white-space:normal;overflow-wrap:anywhere;min-width:0}</style></head>");
return {html:out,core,ui,registry};
}
module.exports={integrate};
