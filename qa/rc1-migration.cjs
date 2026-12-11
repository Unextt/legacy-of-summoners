'use strict';
const OLD='legacy-summoners-v1',NEW='legacy-summoners-v0131',FORMAT='summoners-v0131-save',DEV='summoners-v0131-dev4',BACKUP=NEW+'-before-import';
function decode(G,raw){
 try{const x=JSON.parse(raw),wrapped=x?.format===FORMAT||x?.format===DEV,p=wrapped?x.payload:x;
 if(!p||typeof p!=='object'||Array.isArray(p))return {ok:false,reason:'invalid'};
 if(p.fight||p.run||p.offlineTarget)return {ok:false,reason:'active'};
 if(!wrapped&&(Object.hasOwn(p,'growthMastery')||Object.values(p.items||{}).some(a=>a&&Object.hasOwn(a,'awaken'))))return {ok:false,reason:'unwrapped'};
 const state=G.load(JSON.stringify(p));return state?{ok:true,state,legacy:!wrapped}:{ok:false,reason:'invalid'};
 }catch{return {ok:false,reason:'invalid'};}
}
function commit(G,storage,raw,now,{replace=false,legacyCopy=false}={}){
 const q=decode(G,raw);if(!q.ok)return q;
 if(!Number.isSafeInteger(now)||now<0)return {ok:false,reason:'clock'};
 try{
 const previous=storage.getItem(NEW);
 if(legacyCopy&&(!q.legacy||storage.getItem(OLD)!==raw))return {ok:false,reason:'sourceChanged'};
 if(previous!==null&&!replace)return {ok:false,reason:'exists'};
 const state=q.state;state.offlineTarget=null;
 // Old elapsed time is never simulated by the new rules; settle legacy hunts before migration.
 // Preserve a future checkpoint rather than rewinding time after clock changes.
 state.offlineStamp=Math.max(now,state.offlineStamp??0);
 const bytes=JSON.stringify(state);if(!G.load(bytes))return {ok:false,reason:'invalid'};
 if(previous!==null){storage.setItem(BACKUP,previous);if(storage.getItem(BACKUP)!==previous)return {ok:false,reason:'storage'};}
 // localStorage setItem is atomic on quota failure. The original key is never written.
 storage.setItem(NEW,bytes);
 return {ok:true,state,legacy:q.legacy};
 }catch{return {ok:false,reason:'storage'};}
}
module.exports={OLD,NEW,FORMAT,DEV,BACKUP,decode,commit};
