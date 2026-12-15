'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('src/ui/theme.js','utf8');
const css=fs.readFileSync('src/styles/theme.css','utf8');
const choices=["legacy","abyss","crimson","emerald","frost","obsidian","phoenix"];
function boot(initial,blocked=false){
 const attrs=new Map(),storage=new Map(initial===null?[]:[['summoners-ui-theme-v035',initial]]),meta={},handlers={};
 const root={setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)};
 const document={documentElement:root,querySelector:()=>meta,addEventListener:(k,fn)=>handlers[k]=fn};
 const localStorage={getItem:k=>{if(blocked)throw Error('blocked');return storage.get(k)},setItem:(k,v)=>{if(blocked)throw Error('blocked');storage.set(k,v)}};
 const context=vm.createContext({document,localStorage});vm.runInContext(script,context);
 return {attrs,storage,meta,handlers,read:code=>vm.runInContext(code,context)};
}
const s=boot(null);
assert.equal(s.attrs.has('data-game-theme'),false);
for(const id of choices){
 const target={id:'game-theme-select',value:id};
 s.handlers.change({target});
 assert.equal(s.read('gameThemeId'),id);
 assert.equal(s.attrs.get('data-game-theme'),id==='legacy'?undefined:id);
 assert.equal(s.storage.get('summoners-ui-theme-v035'),id);
 assert.equal(boot(id).read('gameThemeId'),id);
 assert(s.read('gameThemeView()').includes('value="'+id+'" selected'));
 if(id!=='legacy')assert(css.includes('data-game-theme="'+id+'"'));
}
s.handlers.change({target:{id:'game-theme-select',value:'unknown'}});
assert.equal(s.read('gameThemeId'),'legacy');
assert.equal(boot('invalid').read('gameThemeId'),'legacy');
const b=boot('abyss',true);assert.equal(b.read('gameThemeId'),'legacy');
b.handlers.change({target:{id:'game-theme-select',value:'frost'}});assert.equal(b.read('gameThemeId'),'frost');
assert.equal(b.attrs.get('data-game-theme'),'frost');
assert.equal((s.read('gameThemeView()').match(/<option /g)||[]).length,7);
assert.equal(s.storage.size,1);
console.log('THEME: seven choices, immediate switch, restoration, unknown IDs, blocked storage, independent preference PASS');
