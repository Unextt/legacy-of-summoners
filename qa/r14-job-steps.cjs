'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs'),g=loadEngine(fs.readFileSync(GAME));
const step=(s,k,level)=>{const copy=g.load(JSON.stringify(s)),q=g.jobMilestone(s);assert(copy&&q.can&&q.kind===k&&q.target===level);const jp=s.jp,skills=JSON.stringify(s.skill);while(copy.jlv<level)assert(g.trainJob(copy));assert(g.trainToMilestone(s));assert.equal(s.jp,copy.jp);assert.equal(jp-s.jp,q.cost);assert.equal(s.jlv,level);assert.equal(JSON.stringify(s.skill),skills);};
for(const old of [false,true])for(const path of Object.keys(g.paths)){
 let s=g.fresh('Job travel');Object.assign(s,{lv:65,legacyProgress:old,jp:1e6});
 step(s,'path',g.pathJob(s));assert.equal(s.path,null);assert(g.changePath(s,path));step(s,'kit',3);step(s,'spec',g.specJob(s));assert.equal(s.spec,null);
 if(!old)step(s,'max',50);assert(g.specialize(s,g.paths[path].specs[0]));
 if(old){step(s,'passive',10);assert.equal(g.jobMilestone(s),null);}else for(const [k,n] of [['passive',10],['skill1',15],['skill2',25],['skill3',35],['mastery',50]])step(s,k,n);
 assert.equal(g.jobMilestone(s),null);assert(!g.trainToMilestone(s));assert(g.load(JSON.stringify(s)));
}
const s=g.fresh('Blocked');s.jp=2;assert(!g.trainToMilestone(s));assert.equal(s.jp,2);s.jp=1000;assert(g.start(s,'rat'));assert(!g.trainToMilestone(s));
console.log('PASS job milestones 3 paths, modern/legacy; exact old JP costs including optional overbreeding, no implicit promotion, no partial purchase or combat spend');
