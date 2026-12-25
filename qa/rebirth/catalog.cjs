const fs=require('node:fs'),assert=require('node:assert/strict'),A=require('../../r10e-assets.js');
const {loadEngine,GAME}=require('../merge-pwa-fixture.cjs'),{stable}=require('./lab.cjs');
const G=loadEngine(fs.readFileSync(GAME)),keys=Object.keys;
const files=new Set(JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]).map(e=>e.path));
const asset=p=>assert(files.has(p)&&fs.existsSync(p),String(p));
const seen=new Set(),counts={};
for(const name of ['gear','skills','enemies','zones','pets','dungeons','quests','specs','paths','tradeGoods','bossCards','guildContracts','Echo','Rifts']){
 if(name==='skills'){
  // Pilot 2a07a6c corrected only the Meteor description in this legacy catalog.
  const expected={...stable.skills,sig_pyro:{...stable.skills.sig_pyro,desc:'Наносит магический урон и поджигает цель, не сбивая более сильное горение.'}};
  assert.equal(JSON.stringify(Object.fromEntries(Object.entries(G.skills).filter(([,a])=>!a.legend))),JSON.stringify(expected),'legacy skills including corrected Meteor text');
  assert.equal(Object.keys(G.skills).filter(k=>G.skills[k].legend).length,45);
 }else if(name==='gear'){
  assert.equal(JSON.stringify(Object.fromEntries(Object.entries(G.gear).filter(([,g])=>!g.fate&&!g.art32))),JSON.stringify(stable.gear),'legacy gear');
  assert.equal(Object.values(G.gear).filter(g=>g.fate).length,72);
  assert.equal(Object.values(G.gear).filter(g=>g.art32).length,287);
  for(const k in G.Companions.models)asset('assets/fate/companions/'+k+'.webp');
 }else if(name==='dungeons'){
  const expected=Object.fromEntries(Object.entries(stable.dungeons).map(([id,d])=>[id,{...d,entryLv:Math.max(1,d.lv-3)}]));
  assert.equal(JSON.stringify(G.dungeons),JSON.stringify(expected),'R1.3 dungeon entry thresholds only');
 }else if(name==='enemies'){
  // R1.3: preserve the entire original catalog except the intended boss HP curve.
  const expected=stable.enemies.map(e=>{
   if(!e.boss)return e;
   const lv=e.lv,f=lv<=20?1.4:lv<=50?1.4+(lv-20)*.4/30:lv<=110?1.8+(lv-50)*.7/60:2.5+Math.min(40,lv-110)/40;
   return {...e,hp:Math.ceil(e.hp*f),riftHp:e.hp};
  });
  assert.deepEqual(JSON.parse(JSON.stringify(G.enemies)),JSON.parse(JSON.stringify(expected)),'R1.3 enemy balance');
 }else if(name==='Echo'){
  // Stats and role labels were deliberately redesigned for the 8 wing shapes.
  // Pin their verified data and still require byte-identical old catalog metadata.
  const expected=JSON.parse(JSON.stringify(stable.Echo)),wings=Object.entries(G.Echo.catalog).filter(([id])=>/^w[0-5]-[0-7]$/.test(id)).map(([id,v])=>[id,v.stats,v.role]);
  assert.equal(wings.length,48);assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(wings)).digest('hex'),'f48458c5f2a7a0994dbf735a267f5b9a7117b4cd192863c349b7696d66731544','wing budget and bilingual role data');
  for(const [id,stats,role] of wings)Object.assign(expected.catalog[id],{stats,role});
  for(const [i,value] of [14,19,24,30].entries())Object.assign(expected.effects['tempo'+i],{value,desc:'Сокращает восстановление навыка профессии или специализации раз в 12 с'});
  assert.equal(JSON.stringify(G.Echo),JSON.stringify(expected),'only approved wing stats, roles and profession tempo relic changed');
 }else if(name==='Rifts'){
  const legacy=JSON.parse(JSON.stringify(stable.Rifts)),current=JSON.parse(JSON.stringify(G.Rifts));
  const {unlock,levels,surgeDuration,legendary,...staticContent}=current;
  // Eight scenarios shipped after the original catalog. Pin the V0.36.25 data independently.
  assert.equal(Object.keys(legendary).length,8);
  assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(legendary)).digest('hex'),
    '5eaba2b1e68ae3aafd0ea89c6b947744a13d4ef25ca0190c136c3f90d6ca44ed','V0.36.25 rift scenarios');
  const {unlock:legacyUnlock,levels:legacyLevels,...expectedContent}=legacy;
  expectedContent.phaseNames.legend='Печать хранителя';
  assert.equal(legacyUnlock,18);
  assert.deepEqual(legacyLevels,[18,30,50,80,110,135,150,150]);
  assert.deepEqual(staticContent,expectedContent,'rift themes, enemies, modifiers and capacity stay intact');
  assert.equal(unlock,1);assert.deepEqual(levels,[1,12,30,50,80,110,135,150]);
  assert.equal(surgeDuration,30);
 }else assert.equal(JSON.stringify(G[name]),JSON.stringify(stable[name]),name);
 counts[name]=keys(G[name]).length;
}
for(const e of G.enemies){assert(!seen.has(e.id)&&G.zones[e.zone]&&e.hp>0&&e.lv<=150&&e.lv>0&&G.enemyRules[e.id]);seen.add(e.id);if(e.pet)assert(G.pets[e.pet]);asset(A.enemy(e))}
for(const [id,d] of Object.entries(G.dungeons)){assert(d.rooms.every(e=>seen.has(e))&&G.zones[d.zone]&&(!d.requires||G.dungeons[d.requires]));asset(A.dungeon(id))}
for(const q of Object.values(G.quests)){
 assert(q.need>0&&G.cities[q.city]&&(!q.prev||G.quests[q.prev]),q.name);
 if(['kill','boss'].includes(q.type))assert(seen.has(q.target),q.name);
 if(q.type==='clear')assert(G.dungeons[q.target],q.name);
}
for(const [i,z] of G.zones.entries()){assert(!z.requires||seen.has(z.requires));asset(A.region(i))}
const specs=Object.values(G.paths).flatMap(p=>p.specs);assert.equal(new Set(specs).size,specs.length);assert.deepEqual(specs.sort(),keys(G.specs).sort());
for(const id of keys(G.pets)){
 assert(G.pets[id].chance>0&&G.pets[id].chance<=1&&G.petMeta[id]);
 for(const n of [1,2,3]){asset(A.pet(id,n));asset(A.petIcon(id,n))}
 asset(A.petCard(id));asset(A.petBookCard(id));
}
for(const id of keys(G.skills))if(!G.skills[id].legend)asset(A.skill(id));
for(const n of [1,2,3])asset('assets/legend/atlas-'+n+'.webp');
for(const id of keys(G.gear))asset(A.gear(G,id==='rift_watch_belt'?'celestial_belt':id));
for(const v of Object.values(G.Echo.catalog))asset(A.echo(({riftSeal:'r4-8',riftHeart:'r4-4',riftHourglass:'r5-8'})[v.id]||v.id,v.slot));
for(const t of Object.values(G.Rifts.themes))assert(t.bosses.every(id=>seen.has(id)));
console.log({counts,echoItems:keys(G.Echo.catalog).length,riftTiers:G.Rifts.levels.length,legacyFallback:['rift_watch_belt']});
// The read-only portal recognizes a numeric release and a separate subtitle.
const launcher=fs.readFileSync('index.html','utf8');
const version=require('../../package.json').version.match(/^(\d+)\.(\d+)\.(\d+)(?:-rc\.(\d+))?$/);
assert(version,'Version format');
const release='V'+version[1]+'.'+version[2]+(version[3]==='0'?'':'.'+version[3]),build=release+(version[4]?' RC'+version[4]:'');
const label=launcher.match(/<p data-los-text="app\.patch">(V\d+\.\d+(?:\.\d+)?)\s*·\s*([^<]+)<\/p>/);
assert(label&&label[1]===release,'Portal release label must stay a static p');
assert.equal(label[1]+' · '+label[2],require('../../i18n.js').dictionaries.ru['app.patch']);
assert.equal(fs.readFileSync('sw.js','utf8').match(/const VERSION = "([^"]+)";/)[1],build);
const page=fs.readFileSync(GAME,'utf8');
// The portal reads the first inline game kernel. Named public modules must
// remain available; their order after LivingWorld is not part of the portal contract.
const kernel=page.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)?.[1];
assert(kernel?.includes('const Game = (() => {')&&kernel.includes('return {LivingWorld,'));
for(const key of ['LivingWorld','Dominion','Aura','WorldChat','WorldEconomy'])assert(G[key],key+' missing from game kernel');
assert(launcher.includes(build)&&page.includes(build));
assert.equal(keys(G.Aura.catalog).length,22);
for(const id of keys(G.Aura.catalog)){asset('assets/auras/'+id+'.png');asset('assets/auras/'+id+'-icon.png');}
asset('assets/auras/manifest.json');

const validate=require('../core-content.cjs');
const ref=loadEngine(require('../merge-pwa-fixture.cjs').get(require('../core-profile.cjs').BASE));
assert.deepEqual(validate(G,ref,files),[]);
const bad={...G,FateCatalog:[...G.FateCatalog,G.FateCatalog[0]],
 Aura:{...G.Aura,chest:{...G.Aura.chest,weights:[100]}},
 skills:{...G.skills,broken:{cd:-1}},
 Talent:{catalog:{...G.Talent.catalog,bad:{...G.Talent.catalog.tal_chaos_1,id:'bad',requires:'bad'}}}};
const paths=new Set(files);paths.delete('assets/auras/fire.png');paths.add('assets/auras/Fire.png');
const failures=validate(bad,ref,paths);
for(const expected of ['duplicate ID','weights','skill/broken','talent/bad','Aura/fire.png'])assert(failures.some(x=>x.includes(expected)),expected);
console.log('PASS CORE cross references and five injected catalog errors');
