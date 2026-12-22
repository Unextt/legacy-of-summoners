// Validation and persistence are independent of browser globals. The backup has no
// transaction of its own. Only explicit user recovery may promote it.
export function createJournal(game,key,storage){
  const backup=key+'-verified';
  let lastGood=null,backupOk=false;
  // These predate every V9 extension. Later catalog and world fields are
  // intentionally left to Game.load's existing migration logic.
  const required=['name','lv','xp','gold','jp','crystals','hp','mp','owned','weapon',
    'items','pets','cards','skill','bosses','questState','clears','keys','warehouse'];
  function read(bytes){
    try{
      let data;
      const inspect=input=>{
        data=input;
        return input?.version!==9||required.every(k=>Object.hasOwn(input,k));
      };
      const state=game.load(bytes,inspect);
      // Older engines used by migration fixtures do not accept a guard.
      if(data===undefined&&!inspect(JSON.parse(bytes)))return null;
      if(!state)return null;
      if(data.version!==9||game.Rifts.active(state))return state;
      const run=data.run,f=data.fight;
      if(run){
        const d=Object.hasOwn(game.dungeons,run.id)&&game.dungeons[run.id];
        // Early dungeon access can leave the hero in the last unlocked region.
        // Validate the recorded entry level and all non-level gates, even if the hero levels up inside.
        const early=d&&Number.isInteger(run.entryLevel)&&Number.isInteger(d.entryLv)&&
          run.entryLevel>=d.entryLv&&run.entryLevel<game.zones[d.zone].lv&&run.entryLevel<=state.lv&&
          game.openZone(state,state.zone)&&game.openZone({...state,lv:Math.max(state.lv,d.lv)},d.zone)&&
          (!d.requires||!!state.clears[d.requires]);
        if(!d||!Number.isInteger(run.room)||!d.rooms[run.room]||(d.zone!==state.zone&&!early)||
           (run.entryLevel!==undefined&&!early)||(run.fateLoot!==undefined&&run.fateLoot!==1)||(run.gearRolls!==undefined&&(run.gearRolls!==3||run.fateLoot!==1))||(f&&f.id!==d.rooms[run.room]))return null;
        state.run=run;
      }
      if(f){
        // V0.28 battles predate the 45 legend cooldown slots. Only add absent new keys; never repair malformed values or missing legacy keys.
        if(data.legendTalents===undefined&&f.cd&&typeof f.cd==='object'&&!Array.isArray(f.cd))for(const k of Object.keys(game.skills))if(game.skills[k].legend&&!Object.hasOwn(f.cd,k))f.cd[k]=0;
        const e=game.enemies.find(v=>v.id===f.id);
        const bounded=n=>Number.isFinite(n)&&Math.abs(n)<=3600;
        if(!e||(game.FateCombat&&!game.FateCombat.valid(f))||(!run&&e.dungeonOnly&&!(f.worldBoss&&game.WorldBoss?.validFight(state,f)))||!Number.isFinite(f.hp)||f.hp<=0||
           !Number.isFinite(f.elapsed)||f.elapsed<0||!Number.isFinite(f.shield)||
           !['heroNext','enemyNext','petNext','petCd','bleedNext','bossNext','telegraph','potionCd'].every(k=>bounded(f[k]))||
           !Object.keys(game.skills).every(k=>bounded(f.cd?.[k]))||
           !['weak','stun','bleed','ward','bond'].every(k=>bounded(f.effects?.[k]))||
           typeof f.tame!=='boolean'||typeof f.mirror!=='boolean'||
           (f.echoMeeting&&!Object.hasOwn(game.Echo.meetings,f.echoMeeting))||
           (f.casting&&(!Object.hasOwn(game.skills,f.casting.key)||!bounded(f.casting.left))))return null;
        if(f.autoEncounter!==undefined&&(f.autoEncounter!==true||f.elite!==true||e.boss||e.dungeonOnly||f.tame||f.mirror||f.worldBoss||f.dom||run||
           !game.openZone(state,e.zone)||(f.echoMeeting&&(!Number.isInteger(f.echoWave)||f.echoWave<1||f.echoWave>(game.Echo.meetings[f.echoMeeting].waves||1)))))return null;
        if(f.dom&&(!game.Dominion?.validFight(state,f)||run||data.auto||data.offlineTarget))return null;
        state.fight=f;state.auto=data.auto===true;
      }
      return state;
    }catch{return null}
  }
  function write(previous,next){
    const db=storage();
    if(db.getItem(key)!==previous||!read(next))throw Error('save conflict or invalid state');
    if(previous!==null&&previous!==lastGood&&!read(previous))throw Error('invalid source');
    if(db.getItem(key)!==previous)throw Error('profile changed during validation');
    db.setItem(key,next);
    if(db.getItem(key)!==next)throw Error('save readback failed');
    lastGood=next;
    // Keep an exact, settled copy. No previous offline interval may be replayed.
    try{
      db.setItem(backup,next);
      backupOk=db.getItem(backup)===next;
    }catch{backupOk=false}
    return true;
  }
  function candidate(){
    try{const bytes=storage().getItem(backup);return read(bytes)?bytes:null}catch{return null}
  }
  function recover(expected,now,confirmed){
    const db=storage(),raw=candidate(),restored=read(raw);
    if(!restored||confirmed!==undefined&&raw!==confirmed||read(expected)||db.getItem(key)!==expected)return false;
    restored.offlineStamp=Math.max(now,restored.offlineStamp||0);
    const bytes=JSON.stringify(restored);
    if(!read(bytes)||db.getItem(key)!==expected||db.getItem(backup)!==raw)return false;
    db.setItem(key,bytes);
    if(db.getItem(key)!==bytes)return false;
    // The preview may open only the exact profile this recovery committed.
    return confirmed===undefined?true:bytes;
  }
  return {read,write,candidate,recover,backup,get backupOk(){return backupOk}};
}
