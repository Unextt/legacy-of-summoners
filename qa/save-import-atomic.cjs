'use strict';
// Run with Node after bundling. All profiles/storage are synthetic.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,loadEngine,T}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
function memory(seed={},hooks={}){
 const data=new Map(Object.entries(seed)),writes=[];
 const getItem=k=>hooks.read?hooks.read(k,data):data.get(k)??null;
 return {data,writes,getItem,
  setItem(k,v){if(hooks.before)hooks.before(k,v,data);data.set(k,v);writes.push(k);if(hooks.after)hooks.after(k,v,data);},
  removeItem(k){data.delete(k);writes.push(k);}};
}
async function run(){
 const {createJournal}=await import('../src/save/journal.mjs');
 const MIG=new Function('createJournal',fs.readFileSync('src/save/migration.js','utf8')+'\nreturn MIG;')(createJournal);
 const old=JSON.stringify(G.fresh('Current test')),fresh=JSON.stringify({format:MIG.FORMAT,payload:G.fresh('Incoming test')});
 const other=JSON.stringify(G.fresh('Other tab write'));
 const {NEW,BACKUP,OLD}=MIG,VERIFIED=NEW+'-verified',priorBackup='older-before-import-bytes';
 {
  const db=memory({[NEW]:other,[BACKUP]:priorBackup,[VERIFIED]:other});
  const result=MIG.commit(G,db,fresh,T,{replace:true,expected:old});
  assert.equal(result.reason,'sourceChanged');assert.deepEqual(db.writes,[]);
  assert.equal(db.getItem(NEW),other);assert.equal(db.getItem(BACKUP),priorBackup);
 }
 {
  const db=memory();
  assert.equal(MIG.commit(G,db,'{broken',T,{expected:null}).reason,'invalid');
  assert.deepEqual(db.writes,[]);
  const result=MIG.commit(G,db,fresh,T,{expected:null});
  assert(result.ok);assert.equal(db.getItem(NEW),result.bytes);assert.equal(db.getItem(VERIFIED),result.bytes);
  assert.equal(db.getItem(BACKUP),null);assert.equal(result.state.name,'Incoming test');
  assert(result.state.offlineStamp>=T);
 }
 {
  const db=memory({[NEW]:old,[VERIFIED]:old,[BACKUP]:priorBackup,[OLD]:'legacy source untouched'});
  assert.equal(MIG.commit(G,db,fresh,T,{expected:old}).reason,'exists');
  assert.deepEqual(db.writes,[]);
  const result=MIG.commit(G,db,fresh,T,{replace:true,expected:old});
  assert(result.ok);assert.equal(db.getItem(NEW),result.bytes);assert.equal(db.getItem(VERIFIED),result.bytes);
  assert.equal(db.getItem(BACKUP),old);assert.equal(db.getItem(OLD),'legacy source untouched');
 }
 {
  const db=memory({[NEW]:old,[VERIFIED]:old,[BACKUP]:priorBackup},{before(k){if(k===NEW)throw Error('quota');}});
  assert.equal(MIG.commit(G,db,fresh,T,{replace:true,expected:old}).reason,'storage');
  assert.equal(db.getItem(NEW),old);assert.equal(db.getItem(BACKUP),priorBackup);assert.equal(db.getItem(VERIFIED),old);
 }
 {
  let broken=false;
  const db=memory({[NEW]:old,[VERIFIED]:old,[BACKUP]:priorBackup},{
   read(k,db){if(k===NEW&&broken){broken=false;throw Error('transient read failure');}return db.get(k)??null;},
   after(k,v){if(k===NEW&&v!==old)broken=true;}
  });
  assert.equal(MIG.commit(G,db,fresh,T,{replace:true,expected:old}).reason,'storage');
  assert.equal(db.getItem(NEW),old);assert.equal(db.getItem(BACKUP),priorBackup);assert.equal(db.getItem(VERIFIED),old);
 }
 {
  const db=memory({[NEW]:old,[VERIFIED]:old},{after(k,_v,db){if(k===BACKUP){db.set(NEW,other);db.set(VERIFIED,other);}}});
  assert.equal(MIG.commit(G,db,fresh,T,{replace:true,expected:old}).reason,'sourceChanged');
  assert.equal(db.getItem(NEW),other);assert.equal(db.getItem(VERIFIED),other);
 }
 {
  const db=memory({[NEW]:old,[VERIFIED]:old},{after(k,_v,db){if(k===NEW){db.set(NEW,other);db.set(VERIFIED,other);}}});
  assert.equal(MIG.commit(G,db,fresh,T,{replace:true,expected:old}).reason,'sourceChanged');
  assert.equal(db.getItem(NEW),other);assert.equal(db.getItem(VERIFIED),other);
  assert.equal(db.getItem(BACKUP),old);
 }
 {
  const payload=G.fresh('Still fighting');assert(G.start(payload,'rat'));
  const db=memory();
  assert.equal(MIG.commit(G,db,JSON.stringify({format:MIG.FORMAT,payload}),T,{expected:null}).reason,'active');
  assert.deepEqual(db.writes,[]);
 }
 console.log('PASS atomic import: expect empty/match, revalidate malformed/active, preserve exact prior backup, quota/read rollback, concurrent changes before and after primary write.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
