'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const src=fs.readFileSync('summoners-v010c-demo.html','utf8'),mod={exports:{}};
new Function('module',src.match(/<script>([\s\S]*?)<\/script>/)[1])(mod);
const G=mod.exports,W=G.LivingWorld,C=G.WorldChat,t=1796900000000;
const copy=x=>JSON.parse(JSON.stringify(x));
const make=()=>{const s=G.fresh('Тест чата');G.checkpoint(s,t);return s;};
let cases=0;function test(name,fn){fn();cases++;console.log('PASS '+name);}
test('initial chat and stable identity',()=>{const s=make(),p=C.messages(s.worldChat,s.livingWorld);assert(p.length>=1&&p.length<=3);assert(p.every(m=>m.virtual&&m.name&&/^vw-/.test(m.id)));assert.deepEqual(G.load(JSON.stringify(s)).worldChat,s.worldChat);});
test('same time no-op, deterministic and no rollback',()=>{const s=make(),c=s.worldChat,w=s.livingWorld;assert.equal(C.advance(c,w,t),c);assert.equal(C.advance(c,w,t-100000),c);assert.deepEqual(C.advance(c,w,t+C.STEP*8),C.advance(copy(c),copy(w),t+C.STEP*8));});
test('limited offline backlog and bounded history',()=>{const s=make(),w=s.livingWorld;let c=C.advance(s.worldChat,w,t+1e10);assert(c.rows.length<=s.worldChat.rows.length+C.CATCHUP);for(let n=1;n<=300;n++)c=C.advance(c,w,t+1e10+n*C.STEP);assert(c.rows.length<=C.LIMIT);assert(C.restore(c,w));});
test('send, topical reply, cooldown and chronological order',()=>{const s=make(),w=s.livingWorld,c=C.send(s.worldChat,w,t+1,'Где прокачать питомца?');assert(c);const m=C.messages(c,w);assert.equal(m.at(-2).id,'hero');assert.equal(m.at(-1).topic,'pets');assert(m.at(-1).virtual);assert.equal(C.send(c,w,t+2,'Привет'),null);assert.equal(C.send(c,w,t+20000,'   '),null);assert(C.restore(c,w));});
test('disabled chat stays quiet, reenable does not replay',()=>{const s=make(),w=s.livingWorld,c=C.toggle(s.worldChat,w,t,false),a=C.advance(c,w,t+1e9);assert.deepEqual(a.rows,c.rows);assert.equal(C.send(a,w,t+1e9,'Привет'),null);const b=C.toggle(a,w,t+1e9,true);assert.deepEqual(b.rows,a.rows);assert.equal(C.advance(b,w,t+1e9),b);});
test('legacy save migration preserves world',()=>{const s=make(),raw=copy(s);delete raw.worldChat;const a=G.load(JSON.stringify(raw));assert(a);assert.deepEqual(a.livingWorld,s.livingWorld);assert.equal(a.worldChat.cursor,null);});
test('malformed records rejected',()=>{const s=make();for(const mutate of [x=>x.schema=99,x=>x.rows[0][1]=500,x=>x.rows[0][0]=Number.MAX_SAFE_INTEGER,x=>x.rows[0][2]='x'.repeat(161),x=>x.rows[0][3]='unknown',x=>x.rows[0][2]='\u0000']){const a=copy(s);mutate(a.worldChat);assert.equal(G.load(JSON.stringify(a)),null);}});
test('isolated from hero stats and world roster',()=>{const s=make(),before=JSON.stringify(s),a=C.send(s.worldChat,s.livingWorld,t+1,'Привет!');assert(a);assert.equal(JSON.stringify(s),before);});
test('battle scheduler and animation clock byte identical to accepted baseline',()=>{const old=execFileSync('git',['show','b45649b27ce9c66ed23cfeb3dca6bab8766544a0:summoners-v010c-demo.html'],{encoding:'utf8',maxBuffer:8*1024*1024});const loop=x=>x.slice(x.indexOf('let last=performance.now(),saveElapsed=0,carry=0;'));assert.equal(loop(src),loop(old));const visual=x=>x.slice(x.indexOf('/* Read-only visual clock'),x.indexOf('function render(){',x.indexOf('/* Read-only visual clock')));assert.equal(visual(src),visual(old));});
console.log(JSON.stringify({result:'PASS',cases,historyLimit:C.LIMIT,cadenceMs:C.STEP}));
