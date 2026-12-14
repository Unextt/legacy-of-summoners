'use strict';
const fs=require('node:fs');const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');

function targetBuild(G,s,mode){
 const order={damage:[0,1],guard:[1,2],resource:[2,0]}[mode],list=G.Talent.bySpec[s.spec];
 return order.flatMap((b,i)=>list.filter(d=>d.branch===b&&(i===0||d.tier<3)).sort((a,b)=>a.tier-b.tier).map(d=>({d,max:i===0?3:d.tier===2?2:3})));
}
function allocate(G,s,path,spec,mode,spent){
 const buy=(cat,fn)=>{const prev=s.jp;if(!fn())return false;spent[cat]=(spent[cat]||0)+prev-s.jp;return true};
 // Prioritize existing job/skills before new progression; use real train APIs.
 while(buy("job",()=>G.trainJob(s))){}
 if(!s.path&&s.lv>=G.pathLevel(s)&&s.jlv>=G.pathJob(s)){G.changePath(s,path);while(buy("job",()=>G.trainJob(s))){}}
 if(s.path&&!s.spec&&s.lv>=G.specLevel(s)&&s.jlv>=G.specJob(s)){G.specialize(s,spec);while(buy("job",()=>G.trainJob(s))){}}
 for(const [k,a] of Object.entries(G.skills))if(!a.legend&&G.canLearn(s,k))while(buy("old",()=>G.learn(s,k))){}
 for(const [k,d] of Object.entries(G.PM.catalog))if(!d.legend)while(buy("passives",()=>G.PM.train(s,k))){}
 for(const k of Object.keys(G.growthCatalog))while(buy("passives",()=>G.growthTrain(s,k))){}
 if(!s.spec)return;
 for(const [k,a] of Object.entries(G.skills))if(a.legend&&G.canLearn(s,k))while(buy("skills",()=>G.learn(s,k))){}
 for(const {d,max} of targetBuild(G,s,mode))while(G.Talent.quote(s,d.id).rank<max&&buy("talents",()=>G.Talent.train(s,d.id))){}
 while(buy("mastery",()=>G.PM.train(s,"legend_"+spec))){}
}
function snapshot(G,s,spec){return {lv:s.lv,jp:s.jp,path:s.path,spec:s.spec,jlv:s.jlv,mastery:s.spec?G.PM.quote(s,"legend_"+spec).rank:0,points:G.Talent.spent(s),skills:Object.entries(s.skill).filter(([k])=>G.skills[k].legend&&G.skills[k].spec===spec).map(([k,n])=>n)};}
function budget(G,path,spec,mode){
 const s=G.fresh("Budget QA","shadow"),spent={},milestones=[];let wins=0,income=0;
 while(s.lv<150&&wins<10000){allocate(G,s,path,spec,mode,spent);const lv=s.lv,e=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=lv&&G.zones[e.zone].lv<=lv).sort((a,b)=>b.lv-a.lv)[0];const relevance=lv>15?Math.max(.05,1-Math.max(0,lv-e.lv-5)*.09):1,xp=Math.floor(e.xp*(lv>=50?.82:1)*relevance),jp=Math.floor(e.jp*relevance);s.jp+=jp;income+=jp;G.gain(s,xp,true);wins++;if(s.lv!==lv&&[10,20,50,60,80,100,125,150].includes(s.lv)){allocate(G,s,path,spec,mode,spent);milestones.push(snapshot(G,s,spec));}}
 allocate(G,s,path,spec,mode,spent);const z=snapshot(G,s,spec);
 if(z.lv!==150||z.mastery!==100||z.points!==20||z.skills.some(n=>n!==10)||s.jp<0||income!==s.jp+Object.values(spent).reduce((a,b)=>a+b,0))throw Error("budget "+spec+" "+mode);
 return {...z,mode,wins,income,spent,talents:s.legendTalents,milestones};
}
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};}
function actionKeys(G,s){const score=k=>{const p=G.skillPreview(s,k);return p.rows.filter(r=>r.label.includes("урон до защиты")).reduce((n,r)=>n+(r.value||0),0)/(p.cd||1);};return Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k)).sort((a,b)=>score(b)-score(a));}
function fight(G,s,e,rng,keys,tame=false){const prev=s.kills;if(!G.start(s,e.id,tame))return {win:false,t:0,blocked:true};let t=0,used=0;while(s.fight&&t<(e.boss?420:150)){if(s.hp/G.maxHp(s)<.48&&G.potion(s))used++;for(const k of G.legendAutoOrder(s,keys)){const a=G.skills[k],f=s.fight;if(a.legend){if(!G.legendAutoEligible(s,k))continue;}else{if((a.effect==="heal"||k==="drain"||a.effect==="drain")&&s.hp/G.maxHp(s)>.70)continue;if((a.effect==="shield"||k==="ward")&&(f.shield>0||s.hp/G.maxHp(s)>.80))continue;if((a.effect==="bond"||k==="bond")&&f.effects.bond>0)continue;}if(G.cast(s,k,rng))break;}G.tick(s,rng,.75);t+=.75;}const timeout=!!s.fight;if(timeout)G.retreat(s);return {win:s.kills>prev,t,potions:used,timeout};}
function campaign(G,path,spec,mode,seed=1234567){
 const s=G.fresh("Progression","shadow"),rng=seeded(seed),spent={},history=[];let battles=0,loss=0,seconds=0,lastBossTry=-100,lastlv=0,blocked=null;
 function prepare(){allocate(G,s,path,spec,mode,spent);
 for(const id of [...s.owned])if(!G.equipped(s).includes(id))G.sellGear(s,id);if(s.pendingLoot){G.claimPendingLoot(s);for(const id of [...s.owned])if(!G.equipped(s).includes(id))G.sellGear(s,id);}
 for(const slot of ["weapon","armor","belt","ring","head","feet"]){const cur=G.equipped(s).find(id=>G.gearFor(id).slot===slot),list=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=s.lv&&!g.dropOnly&&g.price<=s.gold-75&&(!cur||g.lv>G.gearFor(cur).lv||g.lv===G.gearFor(cur).lv&&g.price>G.gearFor(cur).price)).sort((a,b)=>b[1].lv-a[1].lv||b[1].price-a[1].price);if(list.length)G.buy(s,list[0][0]);}
 for(const id of G.equipped(s)){const g=G.gearFor(id);if(!["weapon","armor","head","feet"].includes(g.slot))continue;for(let i=0;i<5&&s.items[id].plus<3;i++){if(!G.enchant(s,id,rng))break;}}
 for(const id of Object.keys(s.pets)){while(G.evolvePet(s,id)){}for(const t of ["power","skill","unity"])while(G.trainPet(s,id,t)){}}
 if(G.Echo.dualAllowed(s)&&!G.Echo.secondaryPet(s)){const id=Object.keys(s.pets).find(id=>id!==s.activePet&&G.petRole(s,id)==="reserve");if(id)G.Echo.setSecond(s,id);}
 while(s.potions<8&&s.gold>=90)G.buy(s,"potion");if(s.hp<G.maxHp(s)||s.mp<G.maxMp(s)){G.tick(s,rng,25);seconds+=25;}return actionKeys(G,s);}
 while(s.lv<150&&battles<1600){const keys=prepare();let e;const next=G.enemies.filter(e=>!!e.boss&&!e.dungeonOnly&&!s.bosses.includes(e.id)&&G.openZone(s,e.zone)&&e.lv<=s.lv).sort((a,b)=>a.lv-b.lv)[0];if(next&&battles-lastBossTry>=3){e=next;lastBossTry=battles;}else e=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=s.lv&&G.openZone(s,e.zone)).sort((a,b)=>b.lv-a.lv)[0];let tame=false;if(!s.activePet&&s.lv>=3&&s.cards.wolf>0&&!e.boss){e=G.enemies.find(x=>x.id==="wolf");tame=true;}else if(path==="summoner"&&s.activePet&&!Object.keys(s.pets).some(id=>s.pets[id].species==="fairy")&&s.cards.fairy>0&&G.openZone(s,1)&&!e.boss&&s.lv>=8){e=G.enemies.find(x=>x.id==="shade");tame=true;}
 const r=fight(G,s,e,rng,keys,tame);if(r.blocked){blocked="start "+e.id;break;}if(!r.win)loss++;battles++;seconds+=r.t;if(s.lv>=lastlv+10||s.lv===150){history.push({...snapshot(G,s,spec),battles,loss,gold:s.gold,bosses:s.bosses.length,pet:s.pets[s.activePet]?.lv||0});lastlv=s.lv;}if(loss>100){blocked="loss cap";break;}}
 const keys=prepare();let finalBoss=null;if(s.lv===150){const e=G.enemies.find(e=>e.id==="eternalking");if(G.openZone(s,e.zone))finalBoss=fight(G,s,e,rng,keys);}
 return {...snapshot(G,s,spec),mode,battles,loss,seconds,history,blocked,spent,gold:s.gold,pet:s.pets[s.activePet]?.lv||0,secondary:!!G.Echo.secondaryPet(s),bosses:s.bosses,finalBoss};
}
function alternative(G,path,spec,lv,mode,seed,boss){
 const s=G.fresh("Build QA","shadow");s.lv=lv;s.path=path;s.spec=spec;s.jlv=50;s.jp=300000;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
 for(const slot of ["weapon","armor","head","feet","ring","belt"]){const list=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly).sort((a,b)=>b[1].lv-a[1].lv||(b[1].atk||0)-(a[1].atk||0));if(list.length){const id=G.grantGear(s,list[0][0],()=>.75);if(!G.equip(s,id))throw Error("gear");s.items[id].plus=3;}}
 const id=G.grantPet(s,"wolf");s.pets[id].lv=lv;s.pets[id].stage=3;G.assignPet(s,id,"active");if(G.Echo.dualAllowed(s)){const b=G.grantPet(s,"fairy");s.pets[b].lv=lv;s.pets[b].stage=3;G.Echo.setSecond(s,b);}
 for(const [k,a] of Object.entries(G.skills))if(G.canLearn(s,k))s.skill[k]=G.skillRankCap(s,a);
 while(G.PM.train(s,"legend_"+spec)){}for(const {d,max} of targetBuild(G,s,mode))while(G.Talent.quote(s,d.id).rank<max&&G.Talent.train(s,d.id)){}
 if(G.Talent.spent(s)!==G.Talent.points(s))throw Error("points "+spec);
 const primary={damage:0,guard:1,resource:2}[mode],primaryPoints=Object.entries(s.legendTalents).reduce((n,[k,v])=>n+(G.Talent.catalog[k].branch===primary?v:0),0);if(primaryPoints!==Math.min(12,G.Talent.points(s)))throw Error('priority '+spec+' '+mode);
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.potions=10;const e=G.enemies.filter(e=>!e.dungeonOnly&&!!e.boss===boss&&e.lv<=lv).sort((a,b)=>b.lv-a.lv)[0];
 return {spec,lv,mode,seed,boss,build:s.legendTalents,...fight(G,s,e,seeded(seed),actionKeys(G,s))};
}
function run(G){const budgets=[],builds=[],campaigns=[];
 for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs)for(const mode of ["damage","guard","resource"]){budgets.push(budget(G,path,spec,mode));for(const lv of [80,150])for(const boss of [false,true])for(const seed of [1234567,9876543])builds.push(alternative(G,path,spec,lv,mode,seed,boss));}
 for(const [path,spec,mode] of [["mage","pyro","damage"],["warrior","guardian","guard"],["summoner","soulbinder","resource"]])campaigns.push(campaign(G,path,spec,mode));
 const summaries=[];for(const lv of [80,150])for(const boss of [false,true])for(const mode of ["damage","guard","resource"]){const r=builds.filter(x=>x.lv===lv&&x.boss===boss&&x.mode===mode),wins=r.filter(x=>x.win),times=wins.map(x=>x.t).sort((a,b)=>a-b);summaries.push({lv,boss,mode,wins:wins.length,n:r.length,median:times[Math.floor(times.length/2)]??null,min:times[0]??null,max:times.at(-1)??null,potions:wins.reduce((n,x)=>n+x.potions,0)});}
 return {budgets,builds,campaigns,summaries};
}

if(require.main===module){const report=run(loadEngine(fs.readFileSync(GAME)));fs.mkdirSync('qa-output/v029',{recursive:true});fs.writeFileSync('qa-output/v029/progression.json',JSON.stringify(report,null,2));console.log(JSON.stringify({budgets:report.budgets.length,builds:report.builds.length,campaigns:report.campaigns.map(({history,...x})=>x),summary:report.summaries}));}
module.exports={run,budget,campaign,alternative};
