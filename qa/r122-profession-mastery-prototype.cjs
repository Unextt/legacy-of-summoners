"use strict";
// R122.3a prototype only; never edits input HTML.
function makeMastery(){
 const paths={mage:[["reservoir","Резерв маны","mp",1],["focus","Концентрация","castSpeed",1]],warrior:[["constitution","Закалка","hp",1],["precision","Владение оружием","accuracy",1]],summoner:[["bond","Связь с питомцем","pet",1],["vitality","Стойкость призывателя","hp",1]]};
 const specs={chaos:["Сила хаоса","atk",1],oracle:["Источник маны","mp",1],pyro:["Пламенный ритм","castSpeed",1],frostseer:["Ледяное спокойствие","castSpeed",1],bloodsage:["Крепость крови","hp",1],guardian:["Несокрушимость","hp",1],ravager:["Боевой ритм","attackSpeed",1],assassin:["Точный клинок","accuracy",1],templar:["Священная броня","hp",1],ranger:["Безошибочный выстрел","accuracy",1],beast:["Звериная мощь","pet",1],spirit:["Живая душа","hp",1],dragonmaster:["Драконья связь","pet",1],wardenpet:["Защита стаи","hp",1],soulbinder:["Резерв душ","mp",1]};
 const catalog={};for(const [path,list] of Object.entries(paths))list.forEach(([id,name,stat,per],i)=>{catalog["path_"+path+"_"+id]={path,name,stat,per,lv:i?35:20,job:i?20:10,cost:[120,240,480]};});
 for(const [spec,[name,stat,per]] of Object.entries(specs))catalog["spec_"+spec]={spec,name,stat,per,lv:65,job:10,cost:[200,400,800]};
 const belongs=(s,d)=>!!d&&s.lv>=d.lv&&(!d.path||s.path===d.path)&&(!d.spec||s.spec===d.spec);
 const clean=(s,raw)=>{const a={};if(!raw||typeof raw!=="object"||Array.isArray(raw))return a;for(const [k,d] of Object.entries(catalog))if(Object.hasOwn(raw,k)&&belongs(s,d)&&Number.isInteger(raw[k])&&raw[k]>=1&&raw[k]<=3)a[k]=raw[k];return a;};
 const effects=s=>{const out={hp:0,mp:0,atk:0,pet:0,accuracy:0,evasion:0,attackSpeed:0,castSpeed:0};for(const [k,n] of Object.entries(clean(s,s.professionMastery)))out[catalog[k].stat]+=n*catalog[k].per;return out;};
 const quote=(s,k)=>{if(!Object.hasOwn(catalog,k))return null;const d=catalog[k],rank=clean(s,s.professionMastery)[k]||0,cost=d.cost[rank]??null,job=Math.min(d.job,s.legacyProgress?10:50),eligible=belongs(s,d)&&(!!d.path&&!!s.spec||s.jlv>=job);return {rank,cost,eligible,can:eligible&&cost!==null&&!s.fight&&!s.run&&Number.isSafeInteger(s.jp)&&s.jp>=cost};};
 const train=(s,k)=>{const q=quote(s,k);if(!q?.can)return false;const a=clean(s,s.professionMastery);a[k]=q.rank+1;s.jp-=q.cost;s.professionMastery=a;return true;};
 return {catalog,clean,effects,quote,train};
}
function buildCandidate(core){
 const inject=(from,to)=>{if(core.split(from).length!==2)throw Error("Anchor not unique: "+from.slice(0,75));core=core.replace(from,to);};
 inject("const skills={","const PM=("+makeMastery.toString()+")();\nconst skills={");
 inject("version:9,combatAuto:","version:9,professionMastery:{},combatAuto:");
 inject("base.skill={...fresh('x').skill,...base.skill};","base.professionMastery=PM.clean(base,x.professionMastery);base.skill={...fresh('x').skill,...base.skill};");
 inject("for(const t of Object.keys(out))out[t]=Math.min(traitCaps[t],out[t]);","const passive=PM.effects(s);for(const t of Object.keys(out))out[t]=Math.min(traitCaps[t],out[t]+passive[t]);");
 for(const [stat,prop] of [["hp","hp"],["mp","mp"],["atk","atk"]])inject("*(specs[s.spec]?."+prop+"||1))","*(specs[s.spec]?."+prop+"||1)*(1+PM.effects(s)."+stat+"/100))");
 inject("*(1+(bonusEquip(s,'petPct')+stoneBonus(s,'pet'))/100);","*(1+(bonusEquip(s,'petPct')+stoneBonus(s,'pet'))/100)*(1+PM.effects(s).pet/100);");
 inject("return {combatTraits,hitChance","return {PM,combatTraits,hitChance");
 return core;
}
function verify(core){
 const A=Function(core+"\nreturn Game")(), B=Function(buildCandidate(core)+"\nreturn Game")();let checks=0,trained=0;
 const eq=(ok,what)=>{checks++;if(!ok)throw Error(what);};
 const snap=(G,s)=>JSON.stringify([G.stats(s),G.maxHp(s),G.maxMp(s),G.petPower(s),G.attack(s),G.def(s)]);
 eq(Object.keys(B.PM.catalog).length===21,"catalog");
 for(const [path,p] of Object.entries(A.paths))for(const spec of p.specs)for(const race of Object.keys(A.races))for(const lv of [65,100,150]){
   const a=A.fresh("QA",race);Object.assign(a,{path,spec,lv,jlv:50,jp:10000});const b=B.load(JSON.stringify(a));eq(!!b,"migration");eq(snap(A,a)===snap(B,b),"old stats");eq(Object.keys(b.professionMastery).length===0,"old empty");
   const eligible=Object.keys(B.PM.catalog).filter(k=>B.PM.quote(b,k).eligible);eq(eligible.length===3,"three tracks");
   const before=b.jp,hp=b.hp,mp=b.mp;
   for(const k of eligible){const d=B.PM.catalog[k];for(let n=0;n<3;n++){eq(B.PM.quote(b,k).cost===d.cost[n],"quote");eq(B.PM.train(b,k),"train");trained++;}eq(!B.PM.train(b,k),"max");}
   eq(before-b.jp===3080,"JP total");eq(b.hp===hp&&b.mp===mp,"no healing");eq(Object.keys(b.professionMastery).length===3,"three tracks");
   const round=B.load(JSON.stringify(b));eq(!!round&&JSON.stringify(round.professionMastery)===JSON.stringify(b.professionMastery),"round trip");eq(snap(B,b)===snap(B,round),"round stats");
   for(const [k,v] of Object.entries(B.combatTraits(b)))eq(v<=B.traitCaps[k],"trait cap");
   for(const f of ["hp","mp","atk","pet"])eq(B.PM.effects(b)[f]<=6,"passive cap");
   const bad={...b,professionMastery:{[eligible[0]]:4,[eligible[1]]:1.5,unknown:3,["spec_"+Object.keys(A.specs).find(k=>k!==spec)]:3}};eq(Object.keys(B.PM.clean(bad,bad.professionMastery)).length===0,"reject malformed");
   const early={...b,lv:1,professionMastery:{}};eq(!B.PM.train(early,eligible[0]),"early");const busy={...b,professionMastery:{},fight:{}};eq(!B.PM.train(busy,eligible[0]),"combat");const run={...b,professionMastery:{},run:{}};eq(!B.PM.train(run,eligible[0]),"dungeon");const poor={...b,professionMastery:{},jp:0};eq(!B.PM.train(poor,eligible[0]),"poor");
 }
 return {checks,trained,profiles:135,passives:21,scope:"isolated core prototype; no browser, PWA or balance acceptance"};
}
module.exports={makeMastery,buildCandidate,verify};
if(require.main===module){const fs=require('node:fs');const html=fs.readFileSync(process.argv[2],'utf8');console.log(JSON.stringify(verify(html.match(/<script>([\s\S]*?)<\/script>/)[1]),null,2));}
