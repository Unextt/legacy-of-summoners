import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import fixture from './merge-pwa-fixture.cjs'
const {get,loadEngine,GAME}=fixture
const baseline='28da1a38362d455bf760019c18af8bddd4f7a230'
const A=loadEngine(get(baseline)), B=loadEngine(readFileSync(GAME))
const p=JSON.stringify
function seeded(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function oldFixture(lv,race,path,spec){
 const s=A.fresh('Compatibility',race)
 Object.assign(s,{lv,jlv:lv>=50?50:lv>=20?20:5,path:lv>=20?path:null,spec:lv>=50?spec:null})
 for (const [slot,max] of [['weapon',8],['armor',8],['head',8],['feet',8],['ring',0],['belt',0]]) {
   const pair=Object.entries(A.gear).filter(([id,g])=>g.lv<=lv&&g.slot===slot&&!g.dropOnly).sort((a,b)=>b[1].lv-a[1].lv)[0]
   if(!pair)continue
   const id=A.grantGear(s,pair[0]); if (id&&A.equip(s,id)) s.items[id].plus=max
 }
 for (const k of Object.keys(A.skills)) if(A.canLearn(s,k)) s.skill[k]=1
 s.bosses=A.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id)
 s.hp=A.maxHp(s); s.mp=A.maxMp(s)
 return p(s)
}
let checks=0
for(const [race,path,spec] of [['dawn','warrior','guardian'],['shadow','mage','oracle'],['wild','summoner','beast'],['dawn','warrior','assassin']]){
 for(const lv of [16,40,80,150]){
   const payload=oldFixture(lv,race,path,spec), a=A.load(payload),b=B.load(payload)
   assert.ok(a&&b, [race,path,spec,lv]); assert.equal(p(a),p(b), 'save changed')
   for(const k of ['stats','combatTraits','maxHp','maxMp','attack','def','growthRegenRates']) assert.equal(p(A[k](a)),p(B[k](b)),k)
   const enemy=A.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.zone===a.zone).sort((x,y)=>Math.abs(x.lv-lv)-Math.abs(y.lv-lv))[0]
   if(!enemy||!A.start(a,enemy.id))continue
   assert.equal(B.start(b,enemy.id),true)
   const x=seeded(lv), y=seeded(lv)
   for(let i=0;i<100&&a.fight;i++){
     if (i%10===0) {
       const skill=Object.keys(a.skill).find(k=>a.skill[k]&&A.canLearn(a,k)&&A.ready(a.fight,k))
       if(skill) {assert.equal(A.cast(a,skill,x),B.cast(b,skill,y))}
     }
     A.tick(a,x,.25); B.tick(b,y,.25); assert.equal(p(a),p(b), 'trace diverged at '+i+' '+[race,path,spec,lv])
   }
   checks++
 }
}
console.log('PASS '+checks+' identical seeded battle traces and 16 previous saves, accessories deliberately +0')
