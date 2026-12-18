
const MIG=(()=>{'use strict';
const OLD='legacy-summoners-v0131',ORIGINAL='legacy-summoners-v1',NEW='legacy-summoners-v014',FORMAT='summoners-v014-save',DEV='summoners-v0131-dev4',LEGACY='summoners-v0131-save',BACKUP=NEW+'-before-import';
function decode(G,raw){
 try{const x=JSON.parse(raw),wrapped=[FORMAT,DEV,LEGACY].includes(x?.format),p=wrapped?x.payload:x;
 if(!p||typeof p!=='object'||Array.isArray(p))return {ok:false,reason:'invalid'};
 if(p.fight||p.run||p.offlineTarget)return {ok:false,reason:'active'};
 if(!wrapped&&(p.echo||Object.hasOwn(p,'growthMastery')||Object.values(p.items||{}).some(a=>a&&Object.hasOwn(a,'awaken'))))return {ok:false,reason:'unwrapped'};
 const state=createJournal(G,NEW,()=>null).read(JSON.stringify(p));return state?{ok:true,state,legacy:!wrapped}:{ok:false,reason:'invalid'};
 }catch{return {ok:false,reason:'invalid'};}
}
function commit(G,storage,raw,now,{replace=false,legacyCopy=false,expected}={}){
 const q=decode(G,raw);if(!q.ok)return q;
 if(!Number.isSafeInteger(now)||now<0)return {ok:false,reason:'clock'};
 let previous=null,bytes=null,previousBackup=null,wrote=false,backed=false;
 const abort=reason=>{
  // Only restore values we can still identify as our own; never overwrite a
  // newer write made in another window while this request was in progress.
  try{
   if(wrote&&storage.getItem(NEW)===bytes){
    if(previous===null)storage.removeItem(NEW);else storage.setItem(NEW,previous);
   }
   if(backed&&storage.getItem(NEW)===previous&&storage.getItem(BACKUP)===previous){
    if(previousBackup===null)storage.removeItem(BACKUP);else storage.setItem(BACKUP,previousBackup);
   }
  }catch{}
  return {ok:false,reason};
 };
 try{
 previous=storage.getItem(NEW);
 if(expected!==undefined&&previous!==expected)return {ok:false,reason:'sourceChanged'};
 if(legacyCopy){const source=storage.getItem(OLD),legacy=source===null?storage.getItem(ORIGINAL):JSON.stringify({format:LEGACY,payload:JSON.parse(source)});if(legacy!==raw)return {ok:false,reason:'sourceChanged'};}
 if(previous!==null&&!replace)return {ok:false,reason:'exists'};
 const state=q.state;state.offlineTarget=null;
 // Old elapsed time is never simulated by the new rules; settle legacy hunts before migration.
 // Preserve a future checkpoint rather than rewinding time after clock changes.
 state.offlineStamp=Math.max(now,state.offlineStamp??0);state.livingWorld=G.LivingWorld.advance(state.livingWorld,now);state.worldChat=G.WorldChat.advance(state.worldChat,state.livingWorld,now);const prevEconomy=state.worldEconomy;state.worldEconomy=G.WorldEconomy.advance(prevEconomy,state.livingWorld,now);const linked=G.WorldEconomy.linkChat(state.worldEconomy,prevEconomy,state.worldChat,state.livingWorld,now);state.worldEconomy=linked.economy;state.worldChat=linked.chat;
 bytes=JSON.stringify(state);const journal=createJournal(G,NEW,()=>null);
 if(!journal.read(bytes))return {ok:false,reason:'invalid'};
 if(storage.getItem(NEW)!==previous)return {ok:false,reason:'sourceChanged'};
 if(previous!==null&&journal.read(previous)){
  previousBackup=storage.getItem(BACKUP);
  if(storage.getItem(NEW)!==previous)return {ok:false,reason:'sourceChanged'};
  storage.setItem(BACKUP,previous);backed=true;
  if(storage.getItem(BACKUP)!==previous)return abort('storage');
 }
 // Native setItem is atomic on quota failure. The original legacy key is never written.
 if(storage.getItem(NEW)!==previous)return abort('sourceChanged');
 storage.setItem(NEW,bytes);wrote=true;
 if(storage.getItem(NEW)!==bytes)return abort('sourceChanged');
 try{storage.setItem(NEW+'-verified',bytes)}catch{}
 return {ok:true,state,bytes,legacy:q.legacy};
 }catch{return abort('storage');}
}
return {OLD,ORIGINAL,NEW,FORMAT,DEV,BACKUP,decode,commit};
})();